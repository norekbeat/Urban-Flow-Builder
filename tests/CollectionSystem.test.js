import { describe, it, expect, beforeEach } from 'vitest';
import { CollectionSystem, CARD_SETS, collectionSystem } from '../../src/game/CollectionSystem.js';

describe('CollectionSystem', () => {
  let collection;

  beforeEach(() => {
    collection = new CollectionSystem();
  });

  describe('constructor', () => {
    it('should initialize cardsByZone for all zone types', () => {
      expect(collection.cardsByZone.residential).toBeDefined();
      expect(collection.cardsByZone.park).toBeDefined();
      expect(collection.cardsByZone.commerce).toBeDefined();
      expect(collection.cardsByZone.industry).toBeDefined();
    });

    it('should initialize cardsByVariant', () => {
      expect(collection.cardsByVariant.normal).toBeDefined();
      expect(collection.cardsByVariant.silver).toBeDefined();
      expect(collection.cardsByVariant.gold).toBeDefined();
    });

    it('should initialize counters to zero', () => {
      expect(collection.totalCardsCollected).toBe(0);
      expect(collection.uniqueCards).toBe(0);
    });
  });

  describe('trackCard', () => {
    it('should track card quadrants by zone type', () => {
      const card = {
        id: 'test1',
        tier: 'common',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'park', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        variant: 'normal'
      };

      collection.trackCard(card);

      expect(collection.cardsByZone.residential.common).toBe(1);
      expect(collection.cardsByZone.park.common).toBe(1);
    });

    it('should track card variant', () => {
      const card = {
        id: 'test1',
        tier: 'common',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        variant: 'silver'
      };

      collection.trackCard(card);

      expect(collection.cardsByVariant.silver.count).toBe(1);
    });

    it('should increment total cards collected', () => {
      const card = {
        id: 'test1',
        tier: 'common',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        variant: 'normal'
      };

      collection.trackCard(card);

      expect(collection.totalCardsCollected).toBe(2);
    });
  });

  describe('_recalculateSets', () => {
    it('should calculate set progress', () => {
      const card = {
        id: 'test1',
        tier: 'common',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'park', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        variant: 'normal'
      };

      collection.trackCard(card);

      expect(collection.setProgress.starter).toBeDefined();
      expect(collection.setProgress.starter.count).toBeGreaterThan(0);
    });
  });

  describe('getActiveBonuses', () => {
    it('should return array of bonuses', () => {
      const card = {
        id: 'test1',
        tier: 'common',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'residential', bonus: false },
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false }
        ],
        variant: 'normal'
      };

      collection.trackCard(card);

      const bonuses = collection.getActiveBonuses();

      expect(Array.isArray(bonuses)).toBe(true);
    });
  });

  describe('getSetProgress', () => {
    it('should return progress for known set', () => {
      collection.setProgress = {
        starter: { count: 5, highestCompleted: 0 }
      };

      const progress = collection.getSetProgress('starter');

      expect(progress.count).toBe(5);
    });

    it('should return default for unknown set', () => {
      const progress = collection.getSetProgress('unknown');

      expect(progress.count).toBe(0);
      expect(progress.highestCompleted).toBe(-1);
    });
  });

  describe('getCollectionSummary', () => {
    it('should return summary with all required fields', () => {
      const summary = collection.getCollectionSummary();

      expect(summary.totalCardsCollected).toBe(0);
      expect(summary.uniqueCards).toBe(0);
      expect(summary.setsCompleted).toBeDefined();
      expect(summary.totalSets).toBe(Object.keys(CARD_SETS).length);
      expect(summary.sets).toBeDefined();
      expect(summary.variants).toBeDefined();
      expect(summary.zones).toBeDefined();
    });
  });

  describe('getRecentCards', () => {
    it('should return array of cards', () => {
      const recent = collection.getRecentCards(10);

      expect(Array.isArray(recent)).toBe(true);
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize collection data', () => {
      collection.totalCardsCollected = 100;

      const serialized = collection.serialize();

      expect(serialized.totalCardsCollected).toBe(100);
    });

    it('should deserialize collection data', () => {
      collection.deserialize({ totalCardsCollected: 50 });

      expect(collection.totalCardsCollected).toBe(50);
    });
  });
});

describe('CARD_SETS', () => {
  it('should have all required sets', () => {
    expect(CARD_SETS.starter).toBeDefined();
    expect(CARD_SETS.residential_growth).toBeDefined();
    expect(CARD_SETS.green_city).toBeDefined();
    expect(CARD_SETS.commercial_empire).toBeDefined();
  });

  it('should have required properties for each set', () => {
    for (const [id, set] of Object.entries(CARD_SETS)) {
      expect(set.name).toBeDefined();
      expect(set.description).toBeDefined();
      expect(set.icon).toBeDefined();
      expect(set.bonuses).toBeDefined();
      expect(Array.isArray(set.bonuses)).toBe(true);
      expect(set.tiers).toBeDefined();
      expect(Array.isArray(set.tiers)).toBe(true);
    }
  });

  it('should have thresholds in bonuses', () => {
    for (const [id, set] of Object.entries(CARD_SETS)) {
      for (const bonus of set.bonuses) {
        expect(bonus.requirement).toBeGreaterThan(0);
        expect(bonus.bonus).toBeDefined();
        expect(bonus.bonus.type).toBeDefined();
        expect(bonus.bonus.value).toBeDefined();
      }
    }
  });
});