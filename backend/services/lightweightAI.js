// Lightweight AI Service for ASUS Vivobook i5
// Optimized for low resource usage

class LightweightAIService {
  constructor() {
    // Medical term embeddings (lightweight)
    this.medicalVocab = this.initializeMedicalVocab();
    this.ayurvedaKnowledgeBase = this.initializeAyurvedaKB();
  }

  // Initialize medical vocabulary with semantic relationships
  initializeMedicalVocab() {
    return {
      // English to Ayurveda mappings
      symptoms: {
        'fever': { ayurveda: ['ज्वर', 'तापमान'], confidence: 0.95 },
        'headache': { ayurveda: ['शिरःशूल', 'सिरदर्द'], confidence: 0.90 },
        'cough': { ayurveda: ['कास', 'खांसी'], confidence: 0.95 },
        'cold': { ayurveda: ['कफ दोष', 'शीत'], confidence: 0.85 },
        'pain': { ayurveda: ['वेदना', 'दुःख'], confidence: 0.80 },
        'stress': { ayurveda: ['तनाव', 'चिंता'], confidence: 0.85 },
        'fatigue': { ayurveda: ['श्रम', 'थकान'], confidence: 0.80 }
      },
      
      // Body parts
      bodyParts: {
        'head': { ayurveda: ['शिर', 'मस्तक'], confidence: 0.90 },
        'heart': { ayurveda: ['हृदय'], confidence: 0.95 },
        'stomach': { ayurveda: ['उदर', 'पेट'], confidence: 0.90 },
        'joints': { ayurveda: ['संधि'], confidence: 0.90 }
      },
      
      // Treatments
      treatments: {
        'herb': { ayurveda: ['औषधि', 'जड़ी-बूटी'], confidence: 0.85 },
        'medicine': { ayurveda: ['दवा', 'औषध'], confidence: 0.90 },
        'therapy': { ayurveda: ['चिकित्सा'], confidence: 0.80 }
      }
    };
  }

  // Initialize Ayurveda knowledge base
  initializeAyurvedaKB() {
    return {
      doshas: [
        { name: 'वात', english: 'vata', keywords: ['movement', 'wind', 'nervous', 'dry'], confidence: 1.0 },
        { name: 'पित्त', english: 'pitta', keywords: ['fire', 'heat', 'metabolism', 'bile'], confidence: 1.0 },
        { name: 'कफ', english: 'kapha', keywords: ['water', 'earth', 'structure', 'phlegm'], confidence: 1.0 }
      ],
      
      commonHerbs: [
        { name: 'अश्वगंधा', english: 'ashwagandha', keywords: ['stress', 'energy', 'strength'], confidence: 1.0 },
        { name: 'त्रिफला', english: 'triphala', keywords: ['digestion', 'cleanse', 'detox'], confidence: 1.0 },
        { name: 'ब्राह्मी', english: 'brahmi', keywords: ['memory', 'brain', 'mental'], confidence: 1.0 },
        { name: 'तुलसी', english: 'tulsi', keywords: ['immunity', 'respiratory', 'holy'], confidence: 1.0 }
      ],
      
      conditions: [
        { name: 'संधिवात', english: 'arthritis', keywords: ['joint', 'pain', 'inflammation'], confidence: 0.9 },
        { name: 'प्रमेह', english: 'diabetes', keywords: ['sugar', 'blood', 'urine'], confidence: 0.9 },
        { name: 'अम्लपित्त', english: 'acidity', keywords: ['acid', 'stomach', 'burn'], confidence: 0.9 }
      ]
    };
  }

  // Lightweight semantic search (no heavy models needed)
  async intelligentSearch(query, options = {}) {
    const results = [];
    const queryLower = query.toLowerCase();
    
    // Step 1: Direct vocabulary matching
    const vocabResults = this.searchMedicalVocab(queryLower);
    results.push(...vocabResults);

    // Step 2: Ayurveda knowledge base search
    const kbResults = this.searchKnowledgeBase(queryLower);
    results.push(...kbResults);

    // Step 3: Fuzzy matching for typos
    const fuzzyResults = this.fuzzyMatch(queryLower);
    results.push(...fuzzyResults);

    // Step 4: Contextual suggestions
    const contextResults = this.getContextualSuggestions(queryLower);
    results.push(...contextResults);

    // Remove duplicates and sort by confidence
    const uniqueResults = this.removeDuplicates(results);
    return uniqueResults
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, options.limit || 10);
  }

  searchMedicalVocab(query) {
    const results = [];
    
    // Search symptoms
    for (const [symptom, data] of Object.entries(this.medicalVocab.symptoms)) {
      if (query.includes(symptom) || symptom.includes(query)) {
        data.ayurveda.forEach(term => {
          results.push({
            code: `AI-SYM-${Date.now()}`,
            term: term,
            englishTranslation: symptom,
            category: 'Symptom',
            description: `Ayurvedic term for ${symptom}`,
            confidence: data.confidence,
            source: 'Lightweight AI',
            aiGenerated: true
          });
        });
      }
    }

    return results;
  }

  searchKnowledgeBase(query) {
    const results = [];
    
    // Search doshas
    this.ayurvedaKnowledgeBase.doshas.forEach(dosha => {
      const matchScore = this.calculateKeywordMatch(query, dosha.keywords);
      if (matchScore > 0.3) {
        results.push({
          code: `AI-DOSHA-${dosha.english}`,
          term: dosha.name,
          englishTranslation: dosha.english,
          category: 'Dosha',
          description: `${dosha.name} dosha - related to: ${dosha.keywords.join(', ')}`,
          confidence: dosha.confidence * matchScore,
          source: 'Ayurveda AI',
          aiGenerated: true,
          keywords: dosha.keywords
        });
      }
    });

    // Search herbs
    this.ayurvedaKnowledgeBase.commonHerbs.forEach(herb => {
      const matchScore = this.calculateKeywordMatch(query, herb.keywords);
      if (matchScore > 0.3 || query.includes(herb.english)) {
        results.push({
          code: `AI-HERB-${herb.english}`,
          term: herb.name,
          englishTranslation: herb.english,
          category: 'Medicine',
          description: `${herb.name} - beneficial for: ${herb.keywords.join(', ')}`,
          confidence: herb.confidence * (matchScore || 0.8),
          source: 'Herbal AI',
          aiGenerated: true,
          keywords: herb.keywords
        });
      }
    });

    return results;
  }

  calculateKeywordMatch(query, keywords) {
    let matches = 0;
    keywords.forEach(keyword => {
      if (query.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(query)) {
        matches++;
      }
    });
    return matches / keywords.length;
  }

  fuzzyMatch(query) {
    const results = [];
    const commonTerms = [
      { term: 'वात', english: 'vata', variations: ['vata', 'vayu', 'wind'] },
      { term: 'पित्त', english: 'pitta', variations: ['pitta', 'pita', 'bile'] },
      { term: 'कफ', english: 'kapha', variations: ['kapha', 'kapa', 'phlegm'] }
    ];

    commonTerms.forEach(item => {
      const similarity = this.calculateSimilarity(query, item.english);
      if (similarity > 0.6) {
        results.push({
          code: `AI-FUZZY-${item.english}`,
          term: item.term,
          englishTranslation: item.english,
          category: 'Dosha',
          description: `Did you mean "${item.english}"? ${item.term} is a primary dosha in Ayurveda`,
          confidence: similarity * 0.8,
          source: 'Fuzzy AI',
          aiGenerated: true,
          suggestion: true
        });
      }
    });

    return results;
  }

  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[str2.length][str1.length];
  }

  getContextualSuggestions(query) {
    // Provide helpful suggestions for any query
    return [{
      code: `AI-CONTEXT-${Date.now()}`,
      term: `Contextual suggestions for "${query}"`,
      englishTranslation: query,
      category: 'AI Suggestion',
      description: `Based on your search for "${query}", you might find these Ayurvedic concepts helpful: त्रिदोष (three doshas), चक्र (energy centers), प्राण (life force)`,
      confidence: 0.5,
      source: 'Context AI',
      aiGenerated: true,
      suggestions: ['वात दोष', 'पित्त दोष', 'कफ दोष', 'अश्वगंधा', 'त्रिफला']
    }];
  }

  removeDuplicates(results) {
    const seen = new Set();
    return results.filter(item => {
      const key = `${item.term}-${item.englishTranslation}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // Get AI confidence score for any text
  getConfidenceScore(text, context = '') {
    let score = 0.5; // Base confidence

    // Boost for Sanskrit/Devanagari
    if (/[\u0900-\u097F]/.test(text)) score += 0.2;
    
    // Boost for medical terms
    if (context.includes('medical') || context.includes('ayurveda')) score += 0.2;
    
    // Boost for exact matches
    if (this.isKnownTerm(text)) score += 0.3;

    return Math.min(score, 1.0);
  }

  isKnownTerm(text) {
    const knownTerms = ['वात', 'पित्त', 'कफ', 'अश्वगंधा', 'त्रिफला', 'ब्राह्मी'];
    return knownTerms.some(term => 
      text.includes(term) || term.includes(text.toLowerCase())
    );
  }
}

module.exports = LightweightAIService;