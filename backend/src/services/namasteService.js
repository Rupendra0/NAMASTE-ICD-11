const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

class NamasteService {
  constructor() {
    this.namasteData = [];
    this.loadNamasteData();
  }

  async loadNamasteData() {
    return new Promise((resolve, reject) => {
      const csvPath = path.join(__dirname, '../../data/namaste-codes.csv');
      const results = [];

      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (data) => {
          // Process and clean the data
          const processed = {
            code: data.code,
            term: data.term,
            system: data.system || 'NAMASTE',
            icdTM2: data.ICD_TM2,
            icdBiomedicine: data.ICD_Biomedicine,
            confidence: parseInt(data.confidence) || 0,
            synonyms: data.synonyms ? data.synonyms.split(',').map(s => s.trim()) : []
          };
          results.push(processed);
        })
        .on('end', () => {
          this.namasteData = results;
          resolve(results);
        })
        .on('error', reject);
    });
  }

  // Search NAMASTE terms
  searchTerms(query, limit = 10) {
    if (!query) return [];
    
    const searchTerm = query.toLowerCase();
    const results = this.namasteData.filter(item => {
      return item.term.toLowerCase().includes(searchTerm) ||
             item.code.toLowerCase().includes(searchTerm) ||
             item.synonyms.some(synonym => 
               synonym.toLowerCase().includes(searchTerm)
             );
    });

    return results.slice(0, limit).map(item => ({
      ...item,
      matchScore: this.calculateMatchScore(item, searchTerm)
    })).sort((a, b) => b.matchScore - a.matchScore);
  }

  // Calculate semantic match score
  calculateMatchScore(item, searchTerm) {
    let score = 0;
    
    // Exact term match
    if (item.term.toLowerCase() === searchTerm) score += 100;
    
    // Term contains search
    if (item.term.toLowerCase().includes(searchTerm)) score += 50;
    
    // Code match
    if (item.code.toLowerCase().includes(searchTerm)) score += 30;
    
    // Synonym match
    item.synonyms.forEach(synonym => {
      if (synonym.toLowerCase().includes(searchTerm)) score += 20;
    });

    return score;
  }

  // Get NAMASTE code by ID
  getByCode(code) {
    return this.namasteData.find(item => item.code === code);
  }

  // Get all codes
  getAllCodes() {
    return this.namasteData;
  }

  // Generate FHIR CodeSystem
  generateFHIRCodeSystem() {
    return {
      resourceType: 'CodeSystem',
      id: 'namaste-codes',
      url: 'https://fhir.ayush.gov.in/CodeSystem/namaste',
      version: '1.0.0',
      name: 'NAMASTE_Codes',
      title: 'National AYUSH Morbidity & Standardized Terminologies Electronic',
      status: 'active',
      date: new Date().toISOString(),
      publisher: 'Ministry of Ayush, Government of India',
      description: 'NAMASTE codes for Ayurveda, Siddha, and Unani medical systems',
      caseSensitive: true,
      content: 'complete',
      count: this.namasteData.length,
      concept: this.namasteData.map(item => ({
        code: item.code,
        display: item.term,
        definition: `${item.term} - Traditional medicine concept`,
        property: [
          {
            code: 'icd-tm2',
            valueString: item.icdTM2
          },
          {
            code: 'icd-biomedicine',
            valueString: item.icdBiomedicine
          },
          {
            code: 'confidence',
            valueInteger: item.confidence
          }
        ]
      }))
    };
  }

  // Generate FHIR ConceptMap for NAMASTE to ICD mappings
  generateFHIRConceptMap() {
    return {
      resourceType: 'ConceptMap',
      id: 'namaste-to-icd',
      url: 'https://fhir.ayush.gov.in/ConceptMap/namaste-to-icd',
      version: '1.0.0',
      name: 'NAMASTE_to_ICD_Map',
      title: 'NAMASTE to ICD-11 Concept Mapping',
      status: 'active',
      date: new Date().toISOString(),
      publisher: 'Ministry of Ayush, Government of India',
      sourceUri: 'https://fhir.ayush.gov.in/CodeSystem/namaste',
      targetUri: 'http://id.who.int/icd/release/11/mms',
      group: [
        {
          source: 'https://fhir.ayush.gov.in/CodeSystem/namaste',
          target: 'http://id.who.int/icd/release/11/mms',
          element: this.namasteData.map(item => ({
            code: item.code,
            target: [
              {
                code: item.icdTM2,
                display: `${item.term} (TM2)`,
                equivalence: 'equivalent'
              },
              {
                code: item.icdBiomedicine,
                display: `${item.term} (Biomedicine)`,
                equivalence: 'wider'
              }
            ]
          }))
        }
      ]
    };
  }
}

module.exports = new NamasteService();