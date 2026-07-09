import { describe, it, expect } from 'vitest';
import { 
  normalizeText, 
  extractFeatures, 
  calculateCosineSimilarity, 
  calculateTrustScoreML, 
  detectFraudPattern 
} from './mlEngine';

describe('ML Engine Heuristics & Core Mathematics', () => {
  
  describe('normalizeText', () => {
    it('should lowercase and strip special characters', () => {
      expect(normalizeText('React, TypeScript & Node.JS!')).toBe('react typescript  nodejs');
    });

    it('should handle empty strings cleanly', () => {
      expect(normalizeText('')).toBe('');
    });
  });

  describe('extractFeatures', () => {
    it('should extract term frequencies and skip short words', () => {
      const text = 'hello world hello python js';
      const features = extractFeatures(text);
      
      expect(features.hello).toBe(2);
      expect(features.world).toBe(1);
      expect(features.python).toBe(1);
      // 'js' is shorter than 3 characters, so it should be skipped
      expect(features.js).toBeUndefined();
    });

    it('should extract features from an array of strings', () => {
      const arr = ['software engineer', 'typescript nodejs'];
      const features = extractFeatures(arr);
      
      expect(features.software).toBe(1);
      expect(features.engineer).toBe(1);
      expect(features.typescript).toBe(1);
      expect(features.nodejs).toBe(1);
    });
  });

  describe('calculateCosineSimilarity', () => {
    it('should return 1.0 (identical vectors)', () => {
      const vecA = { react: 2, node: 1 };
      const vecB = { react: 2, node: 1 };
      const similarity = calculateCosineSimilarity(vecA, vecB);
      
      expect(similarity).toBeCloseTo(1.0);
    });

    it('should return 0.0 for completely orthogonal/disjoint vectors', () => {
      const vecA = { react: 2 };
      const vecB = { python: 3 };
      const similarity = calculateCosineSimilarity(vecA, vecB);
      
      expect(similarity).toBe(0.0);
    });

    it('should calculate partial matches correctly', () => {
      const vecA = { react: 1, typescript: 1 };
      const vecB = { react: 1, python: 1 };
      const similarity = calculateCosineSimilarity(vecA, vecB);
      
      // dot product = 1
      // magnitudeA = sqrt(2)
      // magnitudeB = sqrt(2)
      // similarity = 1 / (sqrt(2)*sqrt(2)) = 0.5
      expect(similarity).toBeCloseTo(0.5);
    });
  });

  describe('calculateTrustScoreML', () => {
    it('should calculate maximum trust score for fully verified and complete profiles', () => {
      const score = calculateTrustScoreML({
        isEmailVerified: true,
        profileCompleteness: 1.0,
        yearsOfExperience: 10,
        isVerifiedOrg: true,
        activityScore: 1.0
      });
      
      expect(score).toBe(100);
    });

    it('should calculate accurate partial trust scores', () => {
      const score = calculateTrustScoreML({
        isEmailVerified: true, // 15
        profileCompleteness: 0.8, // 0.8 * 35 = 28
        yearsOfExperience: 5, // (5/10) * 20 = 10
        isVerifiedOrg: false, // 0
        activityScore: 0.5 // 0.5 * 10 = 5
      });
      
      // Total: 15 + 28 + 10 + 0 + 5 = 58
      expect(score).toBe(58);
    });
  });

  describe('detectFraudPattern', () => {
    it('should flag known fraudulent phrases', () => {
      const result = detectFraudPattern('earn from home without experience WhatsApp for details immediately!!!');
      expect(result.isSuspicious).toBe(true);
      expect(result.reason).toContain('whatsapp for details');
    });

    it('should flag excessive capital letters', () => {
      const result = detectFraudPattern('CRITICAL URGENT MULTIPLE OPENINGS APPLY IMMEDIATELY CALL NOW FOR DETAILS WITHOUT DELAY');
      expect(result.isSuspicious).toBe(true);
      expect(result.reason).toContain('capital letters');
    });

    it('should not flag legitimate standard text', () => {
      const result = detectFraudPattern('We are looking for a software developer with experience in React and Node.js.');
      expect(result.isSuspicious).toBe(false);
    });
  });
});
