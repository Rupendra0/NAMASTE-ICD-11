const mongoose = require('mongoose');

// NAMASTE Code Schema
const namasteCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  term: {
    type: String,
    required: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Dosha', 'Prakriti', 'Vikriti', 'Medicine', 'Treatment', 'Symptom', 'Disease', 'Herb']
  },
  description: {
    type: String,
    required: true
  },
  sanskrit: String,
  englishTranslation: String,
  references: [{
    source: String,
    chapter: String,
    verse: String
  }],
  synonyms: [String],
  relatedTerms: [String],
  ayushSystem: {
    type: String,
    enum: ['Ayurveda', 'Yoga', 'Unani', 'Siddha', 'Homeopathy', 'Naturopathy']
  },
  confidence: {
    type: Number,
    default: 1.0,
    min: 0,
    max: 1
  },
  metadata: {
    createdBy: String,
    verifiedBy: String,
    lastUpdated: { type: Date, default: Date.now },
    version: { type: String, default: '1.0' }
  }
}, {
  timestamps: true
});

// ICD-11 Mapping Schema
const icdMappingSchema = new mongoose.Schema({
  namasteCode: {
    type: String,
    required: true,
    ref: 'NAMASTECode'
  },
  icd11Code: {
    type: String,
    required: true
  },
  icd11Uri: String,
  icd11Title: String,
  icd11Definition: String,
  mappingType: {
    type: String,
    required: true,
    enum: ['exact', 'broader', 'narrower', 'related', 'approximate']
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  mappingSource: {
    type: String,
    enum: ['manual', 'ai', 'expert', 'crowd']
  },
  validatedBy: [{
    expert: String,
    date: Date,
    status: { type: String, enum: ['approved', 'rejected', 'pending'] }
  }],
  usageStats: {
    searchCount: { type: Number, default: 0 },
    lastUsed: Date,
    clinicianFeedback: [{
      rating: Number,
      comment: String,
      clinicianId: String,
      date: Date
    }]
  }
}, {
  timestamps: true
});

// Audit Log Schema
const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['search', 'translate', 'map', 'validate', 'export', 'import']
  },
  userId: String,
  sessionId: String,
  endpoint: String,
  method: String,
  requestData: mongoose.Schema.Types.Mixed,
  responseData: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  duration: Number, // milliseconds
  success: Boolean,
  errorMessage: String,
  timestamp: { type: Date, default: Date.now },
  metadata: mongoose.Schema.Types.Mixed
});

// Analytics Schema
const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  metrics: {
    totalSearches: { type: Number, default: 0 },
    uniqueUsers: { type: Number, default: 0 },
    successfulMappings: { type: Number, default: 0 },
    failedMappings: { type: Number, default: 0 },
    averageConfidence: { type: Number, default: 0 },
    topSearchTerms: [String],
    systemUsage: {
      ayurveda: { type: Number, default: 0 },
      yoga: { type: Number, default: 0 },
      unani: { type: Number, default: 0 },
      siddha: { type: Number, default: 0 },
      homeopathy: { type: Number, default: 0 },
      naturopathy: { type: Number, default: 0 }
    }
  }
}, {
  timestamps: true
});

// Create indexes for performance
namasteCodeSchema.index({ term: 'text', description: 'text', sanskrit: 'text' });
icdMappingSchema.index({ namasteCode: 1, icd11Code: 1 });
auditLogSchema.index({ timestamp: -1 });
analyticsSchema.index({ date: -1 });

module.exports = {
  NAMASTECode: mongoose.model('NAMASTECode', namasteCodeSchema),
  ICDMapping: mongoose.model('ICDMapping', icdMappingSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema),
  Analytics: mongoose.model('Analytics', analyticsSchema)
};