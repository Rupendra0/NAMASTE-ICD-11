import React, { useState } from 'react';
import { Code, Languages, ChevronRight, Save, CheckCircle } from 'lucide-react';
import { fhirAPI, analyticsAPI } from '../services/api';

const SearchResults = ({ results, loading }) => {
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [savedBundle, setSavedBundle] = useState(null);
  const [saving, setSaving] = useState(false);

  const getConfidenceBadge = (confidence) => {
    if (confidence >= 90) {
      return 'bg-green-100 text-green-800';
    } else if (confidence >= 70) {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-red-100 text-red-800';
    }
  };

  const handleCodeToggle = (code) => {
    setSelectedCodes(prev => 
      prev.includes(code.code) 
        ? prev.filter(c => c !== code.code)
        : [...prev, code.code]
    );
  };

  const handleSaveEncounter = async () => {
    if (selectedCodes.length === 0) return;

    setSaving(true);
    try {
      // Create FHIR Bundle
      const bundle = {
        resourceType: 'Bundle',
        type: 'transaction',
        entry: selectedCodes.map(code => {
          const namasteCode = results.results.find(r => r.code === code);
          return {
            resource: {
              resourceType: 'Condition',
              code: {
                coding: [
                  {
                    system: 'https://fhir.ayush.gov.in/CodeSystem/namaste',
                    code: namasteCode.code,
                    display: namasteCode.term
                  }
                ]
              },
              subject: {
                reference: 'Patient/demo-patient'
              },
              clinicalStatus: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                    code: 'active'
                  }
                ]
              }
            }
          };
        })
      };

      const savedBundle = await fhirAPI.uploadBundle(bundle);
      setSavedBundle(savedBundle);
      
      // Track encounter event (silently, don't break on failure)
      analyticsAPI.trackEvent('encounter', { 
        codesCount: selectedCodes.length, 
        codes: selectedCodes 
      }).catch(() => {});
      
    } catch (error) {
      // Error handling without console log
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Searching...</span>
      </div>
    );
  }

  if (!results || results.totalResults === 0) {
    return (
      <div className="text-center py-12">
        <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No results found. Try searching for Ayurveda terms like "vata", "pitta", or "kapha".</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Found {results.totalResults} NAMASTE codes
        </h3>
        {selectedCodes.length > 0 && (
          <button
            onClick={handleSaveEncounter}
            disabled={saving}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Encounter ({selectedCodes.length})
              </>
            )}
          </button>
        )}
      </div>

      {/* Search Results */}
      <div className="grid gap-4">
        {results.results.map((item, index) => (
          <div
            key={item.code}
            className={`p-4 border rounded-lg cursor-pointer transition-all ${
              selectedCodes.includes(item.code)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
            onClick={() => handleCodeToggle(item)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-gray-800">
                    {item.code}
                  </code>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getConfidenceBadge(item.confidence)}`}>
                    {item.confidence}% match
                  </span>
                  {selectedCodes.includes(item.code) && (
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                  )}
                </div>
                
                <h4 className="font-semibold text-gray-900 mb-2">{item.term}</h4>
                
                {item.synonyms && item.synonyms.length > 0 && (
                  <p className="text-sm text-gray-600 mb-3">
                    <span className="font-medium">Also known as:</span> {item.synonyms.join(', ')}
                  </p>
                )}
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">
                      <span className="font-medium">ICD-11 TM2:</span>
                      <code className="ml-1 bg-blue-100 px-1 py-0.5 rounded text-xs">{item.icdTM2}</code>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">
                      <span className="font-medium">ICD-11 Biomedicine:</span>
                      <code className="ml-1 bg-green-100 px-1 py-0.5 rounded text-xs">{item.icdBiomedicine}</code>
                    </span>
                  </div>
                </div>
              </div>
              
              <ChevronRight className="h-5 w-5 text-gray-400 ml-4" />
            </div>
          </div>
        ))}
      </div>

      {/* FHIR Bundle Display */}
      {savedBundle && (
        <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            FHIR Bundle Saved Successfully
          </h3>
          <div className="bg-white rounded-md p-4 border">
            <pre className="text-sm text-gray-700 overflow-auto max-h-96">
              {JSON.stringify(savedBundle, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResults;