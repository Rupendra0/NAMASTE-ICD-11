const express = require('express');
const router = express.Router();
const namasteService = require('../services/namasteService');
const { v4: uuidv4 } = require('uuid');

// FHIR CodeSystem endpoint - GET /fhir/CodeSystem/namaste
router.get('/CodeSystem/namaste', async (req, res) => {
  try {
    const codeSystem = namasteService.generateFHIRCodeSystem();
    res.json(codeSystem);
  } catch (error) {
    res.status(500).json({
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'processing',
        diagnostics: 'Failed to generate NAMASTE CodeSystem'
      }]
    });
  }
});

// FHIR ConceptMap endpoint - GET /fhir/ConceptMap/namaste-icd
router.get('/ConceptMap/namaste-icd', async (req, res) => {
  try {
    const conceptMap = namasteService.generateFHIRConceptMap();
    res.json(conceptMap);
  } catch (error) {
    res.status(500).json({
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'processing',
        diagnostics: 'Failed to generate ConceptMap'
      }]
    });
  }
});

// FHIR ValueSet $expand operation
router.get('/ValueSet/$expand', async (req, res) => {
  try {
    const { filter, count } = req.query;
    const maxCount = count ? parseInt(count) : 50;
    
    let codes = namasteService.getAllCodes();
    
    // Apply filter if provided
    if (filter) {
      codes = namasteService.searchTerms(filter, maxCount);
    } else {
      codes = codes.slice(0, maxCount);
    }
    
    const expansion = {
      resourceType: 'ValueSet',
      id: 'namaste-valueset-expansion',
      url: 'https://fhir.ayush.gov.in/ValueSet/namaste-terms',
      version: '1.0.0',
      name: 'NAMASTE_Terms_Expansion',
      status: 'active',
      expansion: {
        identifier: uuidv4(),
        timestamp: new Date().toISOString(),
        total: codes.length,
        offset: 0,
        parameter: filter ? [
          {
            name: 'filter',
            valueString: filter
          }
        ] : [],
        contains: codes.map(code => ({
          system: 'https://fhir.ayush.gov.in/CodeSystem/namaste',
          code: code.code,
          display: code.term
        }))
      }
    };
    
    res.json(expansion);
    
  } catch (error) {
    res.status(500).json({
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'processing',
        diagnostics: 'ValueSet expansion failed'
      }]
    });
  }
});

// FHIR $translate operation
router.post('/$translate', async (req, res) => {
  try {
    const { code, system, target } = req.body;
    
    if (!code) {
      return res.status(400).json({
        resourceType: 'OperationOutcome',
        issue: [{
          severity: 'error',
          code: 'required',
          diagnostics: 'Code parameter is required'
        }]
      });
    }
    
    const namasteCode = namasteService.getByCode(code);
    
    if (!namasteCode) {
      return res.json({
        resourceType: 'Parameters',
        parameter: [
          {
            name: 'result',
            valueBoolean: false
          },
          {
            name: 'message',
            valueString: 'No translation available'
          }
        ]
      });
    }
    
    const translations = [
      {
        name: 'match',
        part: [
          {
            name: 'equivalence',
            valueCode: 'equivalent'
          },
          {
            name: 'concept',
            valueCoding: {
              system: 'http://id.who.int/icd/release/11/mms',
              code: namasteCode.icdTM2,
              display: `${namasteCode.term} (TM2)`
            }
          }
        ]
      },
      {
        name: 'match',
        part: [
          {
            name: 'equivalence',
            valueCode: 'wider'
          },
          {
            name: 'concept',
            valueCoding: {
              system: 'http://id.who.int/icd/release/11/mms',
              code: namasteCode.icdBiomedicine,
              display: `${namasteCode.term} (Biomedicine)`
            }
          }
        ]
      }
    ];
    
    res.json({
      resourceType: 'Parameters',
      parameter: [
        {
          name: 'result',
          valueBoolean: true
        },
        ...translations
      ]
    });
    
  } catch (error) {
    res.status(500).json({
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'processing',
        diagnostics: 'Translation operation failed'
      }]
    });
  }
});

// FHIR Bundle upload for encounters
router.post('/Bundle', async (req, res) => {
  try {
    const bundle = req.body;
    
    if (!bundle || bundle.resourceType !== 'Bundle') {
      return res.status(400).json({
        resourceType: 'OperationOutcome',
        issue: [{
          severity: 'error',
          code: 'structure',
          diagnostics: 'Invalid Bundle resource'
        }]
      });
    }
    
    // Process the bundle and create FHIR-compliant response
    const processedEntries = [];
    
    if (bundle.entry) {
      for (const entry of bundle.entry) {
        if (entry.resource && entry.resource.resourceType === 'Condition') {
          // Enhance condition with dual coding
          const condition = entry.resource;
          
          if (condition.code && condition.code.coding) {
            const enhancedCoding = [];
            
            for (const coding of condition.code.coding) {
              enhancedCoding.push(coding);
              
              // If it's a NAMASTE code, add ICD mappings
              if (coding.system === 'https://fhir.ayush.gov.in/CodeSystem/namaste') {
                const namasteCode = namasteService.getByCode(coding.code);
                if (namasteCode) {
                  enhancedCoding.push({
                    system: 'http://id.who.int/icd/release/11/mms',
                    code: namasteCode.icdTM2,
                    display: `${namasteCode.term} (TM2)`
                  });
                  enhancedCoding.push({
                    system: 'http://id.who.int/icd/release/11/mms',
                    code: namasteCode.icdBiomedicine,
                    display: `${namasteCode.term} (Biomedicine)`
                  });
                }
              }
            }
            
            condition.code.coding = enhancedCoding;
          }
          
          // Add metadata
          condition.meta = {
            versionId: '1',
            lastUpdated: new Date().toISOString(),
            profile: ['https://fhir.ayush.gov.in/StructureDefinition/AyushCondition']
          };
          
          processedEntries.push({
            fullUrl: `urn:uuid:${uuidv4()}`,
            resource: condition,
            response: {
              status: '201 Created',
              location: `Condition/${uuidv4()}`
            }
          });
        }
      }
    }
    
    const responseBundle = {
      resourceType: 'Bundle',
      id: uuidv4(),
      type: 'transaction-response',
      timestamp: new Date().toISOString(),
      entry: processedEntries
    };
    
    res.status(201).json(responseBundle);
    
  } catch (error) {
    res.status(500).json({
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'processing',
        diagnostics: 'Bundle processing failed'
      }]
    });
  }
});

module.exports = router;