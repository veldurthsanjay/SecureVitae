/**
 * SecureVitae Machine Learning Engine (v1.0)
 * 
 * Simple, scalable ML utilities for:
 * 1. Semantic Similarity (Cosine Similarity)
 * 2. Feature Extraction (Skills, Experience, Location)
 * 3. Weighted Heuristic Models (Trust Score, Fraud Detection)
 */

export interface MLFeatures {
  id: string;
  vector: Record<string, number>;
}

export type SimilarityResult = {
  id: string;
  score: number;
};

/**
 * Normalizes text for better feature matching (Lowercase, remove special chars)
 */
export const normalizeText = (text: string): string => {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
};

/**
 * Extracts term frequency features from a string or array
 */
export const extractFeatures = (content: string | string[]): Record<string, number> => {
  const text = Array.isArray(content) ? content.join(' ') : content;
  const tokens = normalizeText(text).split(/\s+/);
  const features: Record<string, number> = {};

  tokens.forEach(token => {
    if (token.length > 2) { // Skip short noise words
      features[token] = (features[token] || 0) + 1;
    }
  });

  return features;
};

/**
 * Calculates Cosine Similarity between two feature vectors
 * Formula: (A · B) / (||A|| * ||B||)
 */
export const calculateCosineSimilarity = (vecA: Record<string, number>, vecB: Record<string, number>): number => {
  const intersection = Object.keys(vecA).filter(key => vecB[key]);
  
  let dotProduct = 0;
  intersection.forEach(key => {
    dotProduct += vecA[key] * vecB[key];
  });

  const magnitudeA = Math.sqrt(Object.values(vecA).reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(Object.values(vecB).reduce((sum, val) => sum + val * val, 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  
  return dotProduct / (magnitudeA * magnitudeB);
};

/**
 * Trust Score Heuristic (Logistic-inspired Weighted Factors)
 */
export const calculateTrustScoreML = (factors: {
  isEmailVerified: boolean;
  profileCompleteness: number; // 0-1
  yearsOfExperience: number;
  isVerifiedOrg?: boolean;
  activityScore: number; // 0-1
}): number => {
  // Weights (can be tuned over time based on "Semi-supervised Learning")
  const weights = {
    email: 15,
    completeness: 35,
    experience: 20,
    org: 20,
    activity: 10
  };

  let score = 0;
  if (factors.isEmailVerified) score += weights.email;
  score += factors.profileCompleteness * weights.completeness;
  
  // Cap experience contribution at 10 years
  const expFactor = Math.min(factors.yearsOfExperience / 10, 1);
  score += expFactor * weights.experience;

  if (factors.isVerifiedOrg) score += weights.org;
  score += factors.activityScore * weights.activity;

  return Math.round(score);
};

/**
 * Fraud/Spam Detection Heuristic (Pattern-based)
 */
export const detectFraudPattern = (content: string): { isSuspicious: boolean; reason?: string } => {
  const suspiciousKeywords = [
    'get rich quick', 'instant income', 'no work required', 
    'whatsapp for details', 'telegram group', 'invest to start',
    'earn from home without experience', 'multiple vacancies urgent'
  ];

  const normalized = normalizeText(content);
  
  // 1. Keyword Check
  for (const keyword of suspiciousKeywords) {
    if (normalized.includes(keyword)) {
      return { isSuspicious: true, reason: `Contains suspicious phrase: "${keyword}"` };
    }
  }

  // 2. High Caps Ratio Check (> 40% caps)
  const uppercaseCount = content.replace(/[^A-Z]/g, '').length;
  if (content.length > 50 && uppercaseCount / content.length > 0.4) {
    return { isSuspicious: true, reason: 'Excessive use of capital letters' };
  }

  return { isSuspicious: false };
};

/**
 * Ranks a list of items based on similarity to a primary vector
 */
export const rankByRelevance = (targetVec: Record<string, number>, items: { id: string; vector: Record<string, number> }[]): SimilarityResult[] => {
  return items
    .map(item => ({
      id: item.id,
      score: calculateCosineSimilarity(targetVec, item.vector)
    }))
    .sort((a, b) => b.score - a.score);
};
