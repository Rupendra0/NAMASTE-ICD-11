import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Heart, Search, BarChart3, FileText, Menu, X, Lightbulb, CheckCircle2, Info } from 'lucide-react';
import SearchBar from './components/SearchBar';
import SearchResults from './components/SearchResults';
import Dashboard from './components/Dashboard';
import { getBaseUrl, getApiUrl } from './config/api';

const queryClient = new QueryClient();

function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [searchResults, setSearchResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [showWelcome, setShowWelcome] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);

  const tabs = [
    { id: 'search', label: 'Search & Translate', icon: Search },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'docs', label: 'FHIR Docs', icon: FileText }
  ];

  const handleSearchResults = (results) => {
    setSearchResults(results);
    setHasSearched(true);
    setShowWelcome(false);
  };

  const handleLoading = (loading) => {
    setIsLoading(loading);
  };

  // Check backend connectivity
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${getBaseUrl()}/health`);
        if (response.ok) {
          setBackendStatus('connected');
        } else {
          setBackendStatus('error');
        }
      } catch (error) {
        setBackendStatus('error');
      }
    };
    
    checkBackend();
    // Check every 30 seconds
    const interval = setInterval(checkBackend, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-3">
                  <Heart className="h-8 w-8 text-blue-600" />
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">NAMASTE-ICD11</h1>
                    <p className="text-xs text-gray-600">Terminology Integration Service</p>
                  </div>
                  {/* Connection Status */}
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      backendStatus === 'connected' ? 'bg-green-500' : 
                      backendStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500 animate-pulse'
                    }`}></div>
                    <span className="text-xs text-gray-500">
                      {backendStatus === 'connected' ? 'Online' : 
                       backendStatus === 'error' ? 'Offline' : 'Connecting...'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>

            {/* Mobile Navigation */}
            {isMobileMenuOpen && (
              <div className="md:hidden border-t py-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Onboarding Banner */}
        {showOnboarding && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-100 border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Lightbulb className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-blue-900">Welcome to NAMASTE-ICD11 Integration!</h3>
                    <p className="text-sm text-blue-700">Try searching for: "vata dosha", "pitta", "fever", or "cough" to see AI-powered translations</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowOnboarding(false)}
                  className="text-blue-600 hover:text-blue-800 p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Connection Error Banner */}
        {backendStatus === 'error' && (
          <div className="bg-red-50 border-b border-red-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-red-600" />
                <p className="text-sm text-red-700">
                  Backend server is not running. Please start the server with: <code className="bg-red-100 px-1 rounded">node server.js</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'search' && (
            <div className="space-y-8">
              {/* Enhanced Hero Section */}
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full mb-6">
                  <Heart className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">WHO ICD-11 Integrated</span>
                </div>
                
                <h1 className="text-5xl md:text-6xl font-bold mb-6">
                  <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    AI-Powered Medical
                  </span>
                  <br />
                  <span className="text-gray-800">Term Translation</span>
                </h1>
                
                <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed">
                  Transform traditional Ayurveda, Siddha, and Unani medical terms into standardized 
                  <span className="font-semibold text-blue-600"> WHO ICD-11</span> codes with our 
                  <span className="font-semibold text-purple-600"> FHIR R4-compliant</span> terminology service
                </p>
              </div>

              {/* Direct Search Interface - Always Visible */}
              <div className="max-w-4xl mx-auto">
                <SearchBar 
                  onSearchResults={handleSearchResults}
                  onLoading={handleLoading}
                />
                
                {/* Quick Examples Below Search */}
                {!searchResults && !isLoading && (
                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600 mb-3">Try these popular terms:</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {[
                        { term: 'vata dosha', label: 'वात दोष' },
                        { term: 'pitta', label: 'पित्त दोष' },
                        { term: 'kapha', label: 'कफ दोष' },
                        { term: 'fever', label: 'ज्वर' },
                        { term: 'cough', label: 'कास' },
                        { term: 'ashwagandha', label: 'अश्वगंधा' }
                      ].map((example) => (
                        <button
                          key={example.term}
                          onClick={() => {
                            const event = new CustomEvent('quickSearch', { detail: example.term });
                            window.dispatchEvent(event);
                          }}
                          className="group px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border border-blue-200 hover:border-blue-300 rounded-lg text-sm transition-all duration-200 hover:shadow-md"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-blue-700 font-medium">{example.term}</span>
                            <span className="text-blue-500 text-xs">{example.label}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Feature Cards */}
              {!searchResults && !isLoading && (
                <div className="mt-16">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="group bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl border border-blue-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <Search className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-blue-900">20+ NAMASTE Codes</h3>
                          <p className="text-sm text-blue-700">Real WHO ICD-11 Integration</p>
                        </div>
                      </div>
                      <p className="text-blue-800 text-sm leading-relaxed">
                        Comprehensive database of traditional Ayush terminology with authentic ICD mappings
                      </p>
                    </div>
                    
                    <div className="group bg-gradient-to-br from-green-50 to-emerald-100 p-8 rounded-2xl border border-green-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <CheckCircle2 className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-green-900">FHIR R4 Standard</h3>
                          <p className="text-sm text-green-700">Healthcare Interoperability</p>
                        </div>
                      </div>
                      <p className="text-green-800 text-sm leading-relaxed">
                        Complete FHIR compliance for seamless EMR integration and global healthcare standards
                      </p>
                    </div>
                    
                    <div className="group bg-gradient-to-br from-purple-50 to-indigo-100 p-8 rounded-2xl border border-purple-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <BarChart3 className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-purple-900">AI-Powered Search</h3>
                          <p className="text-sm text-purple-700">Semantic Understanding</p>
                        </div>
                      </div>
                      <p className="text-purple-800 text-sm leading-relaxed">
                        Advanced NLP with Hugging Face models for intelligent term matching and confidence scoring
                      </p>
                    </div>
                  </div>
                </div>
              )}              {/* Results Section */}
              {(searchResults || isLoading) && (
                <div className="mt-12">
                  <SearchResults 
                    results={searchResults}
                    loading={isLoading}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && <Dashboard />}

          {activeTab === 'docs' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">FHIR R4 API Documentation</h2>
              <div className="prose max-w-none">
                <p className="text-gray-600 mb-6">
                  Complete FHIR R4-compliant API for NAMASTE terminology integration with ICD-11.
                </p>
                
                <div className="grid gap-6">
                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">CodeSystem</h3>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      GET /api/fhir/CodeSystem/namaste
                    </code>
                    <p className="text-gray-600 mt-2">Retrieve the complete NAMASTE CodeSystem resource.</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">ConceptMap</h3>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      GET /api/fhir/ConceptMap/namaste-icd
                    </code>
                    <p className="text-gray-600 mt-2">Get NAMASTE to ICD-11 concept mappings.</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">ValueSet Expansion</h3>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      GET /api/fhir/ValueSet/$expand?filter=term
                    </code>
                    <p className="text-gray-600 mt-2">Expand NAMASTE ValueSet with optional filtering.</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">Translation Operation</h3>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      POST /api/fhir/$translate
                    </code>
                    <p className="text-gray-600 mt-2">Translate NAMASTE codes to ICD-11 equivalents.</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">Bundle Upload</h3>
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      POST /api/fhir/Bundle
                    </code>
                    <p className="text-gray-600 mt-2">Upload encounter bundles with dual NAMASTE/ICD coding.</p>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Interactive API Documentation</h4>
                  <p className="text-blue-700">
                    Visit <a href={`${getBaseUrl()}/api-docs`} target="_blank" className="underline">
                      {getBaseUrl()}/api-docs
                    </a> for complete Swagger/OpenAPI documentation with live testing capabilities.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Floating Help Button */}
        <button
          onClick={() => setShowOnboarding(!showOnboarding)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-50 group"
          title="Toggle Help"
        >
          <Info className="h-6 w-6 group-hover:scale-110 transition-transform" />
        </button>

        {/* Footer */}
        <footer className="bg-white border-t mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-gray-600">
              <p className="mb-2">
                🏥 FHIR R4-compliant NAMASTE-ICD11 Integration Service
              </p>
              <p className="text-sm">
                Built for Ministry of Ayush | 🏆 Hackathon Prototype 2025
              </p>
              <div className="mt-4 flex justify-center items-center gap-4 text-xs">
                <span className={`flex items-center gap-1 ${
                  backendStatus === 'connected' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    backendStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  Backend {backendStatus === 'connected' ? 'Connected' : 'Disconnected'}
                </span>
                <span className="text-gray-400">|</span>
                <span className="flex items-center gap-1 text-blue-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  Frontend Active
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </QueryClientProvider>
  );
}

export default App;
