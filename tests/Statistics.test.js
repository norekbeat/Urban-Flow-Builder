import { describe, it, expect, beforeEach } from 'vitest';
import { Statistics } from '../../src/game/Statistics.js';

describe('Statistics', () => {
  let stats;

  beforeEach(() => {
    stats = new Statistics();
  });

  describe('constructor', () => {
    it('should initialize with default values', () => {
      expect(stats.totalPlayTime).toBe(0);
      expect(stats.sessionsCount).toBe(0);
      expect(stats.totalMoneyEarned).toBe(0);
      expect(stats.totalMoneySpent).toBe(0);
      expect(stats.peakPopulation).toBe(0);
      expect(stats.cardsBought).toBe(0);
      expect(stats.cardsPlaced).toBe(0);
    });

    it('should initialize zonesBuilt with all types', () => {
      expect(stats.zonesBuilt.residential).toBe(0);
      expect(stats.zonesBuilt.park).toBe(0);
      expect(stats.zonesBuilt.commerce).toBe(0);
      expect(stats.zonesBuilt.industry).toBe(0);
    });
  });

  describe('trackMoney', () => {
    it('should track earned money', () => {
      stats.trackMoney(100, 'earned');

      expect(stats.totalMoneyEarned).toBe(100);
      expect(stats.dailyMoneyEarned).toBe(100);
    });

    it('should track spent money', () => {
      stats.trackMoney(50, 'spent');

      expect(stats.totalMoneySpent).toBe(50);
    });

    it('should update mostMoneyHeld when earning', () => {
      stats.trackMoney(100, 'earned');
      stats.trackMoney(200, 'earned');

      expect(stats.mostMoneyHeld).toBe(200);
    });
  });

  describe('trackCardAction', () => {
    it('should track card bought', () => {
      stats.trackCardAction('bought');

      expect(stats.cardsBought).toBe(1);
    });

    it('should track card placed', () => {
      stats.trackCardAction('placed', 'common');

      expect(stats.cardsPlaced).toBe(1);
    });

    it('should track card decayed', () => {
      stats.trackCardAction('decayed');

      expect(stats.cardsDecayed).toBe(1);
    });

    it('should track card rotated', () => {
      stats.trackCardAction('rotated');

      expect(stats.cardsRotated).toBe(1);
    });

    it('should not track zone by tier when placing (zone tracking uses trackZoneAction)', () => {
      stats.trackCardAction('placed', 'common');

      expect(stats.cardsPlaced).toBe(1);
      expect(stats.zonesBuilt.residential).toBe(0);
    });
  });

  describe('trackZoneAction', () => {
    it('should track zone built', () => {
      stats.trackZoneAction('residential', 'built');

      expect(stats.zonesBuilt.residential).toBe(1);
    });

    it('should track zone destroyed', () => {
      stats.trackZoneAction('residential', 'destroyed');

      expect(stats.zonesDestroyed).toBe(1);
    });

    it('should track zone corrupted', () => {
      stats.trackZoneAction('residential', 'corrupted');

      expect(stats.zonesCorrupted).toBe(1);
    });

    it('should track zone repaired', () => {
      stats.trackZoneAction('residential', 'repaired');

      expect(stats.zonesRepaired).toBe(1);
    });
  });

  describe('trackSession', () => {
    it('should track session duration', () => {
      stats.trackSession(0, 60000);

      expect(stats.totalPlayTime).toBe(60000);
      expect(stats.sessionsCount).toBe(1);
      expect(stats.lastSessionTime).toBe(60000);
    });

    it('should update longest session', () => {
      stats.trackSession(0, 60000);
      stats.trackSession(0, 120000);

      expect(stats.longestSession).toBe(120000);
    });
  });

  describe('unlockAchievement', () => {
    it('should add achievement to unlocked list', () => {
      stats.unlockAchievement('first_card');

      expect(stats.achievementsUnlocked).toContain('first_card');
    });

    it('should not add duplicate achievements', () => {
      stats.unlockAchievement('first_card');
      stats.unlockAchievement('first_card');

      expect(stats.achievementsUnlocked).toHaveLength(1);
    });
  });

  describe('updatePopulationStats', () => {
    it('should update peak population', () => {
      stats.updatePopulationStats(100, 100);

      expect(stats.peakPopulation).toBe(100);
    });

    it('should not decrease peak population', () => {
      stats.updatePopulationStats(100, 100);
      stats.updatePopulationStats(50, 50);

      expect(stats.peakPopulation).toBe(100);
    });
  });

  describe('trackPrestige', () => {
    it('should increment prestige count', () => {
      stats.trackPrestige(1.5);

      expect(stats.prestigeCount).toBe(1);
    });

    it('should accumulate prestige multiplier', () => {
      stats.trackPrestige(1.5);
      stats.trackPrestige(2.0);

      expect(stats.totalPrestigeMultiplier).toBe(3.5);
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize all stats', () => {
      stats.totalMoneyEarned = 1000;
      stats.cardsPlaced = 50;
      stats.achievementsUnlocked = ['first_card'];

      const serialized = stats.serialize();

      expect(serialized.totalMoneyEarned).toBe(1000);
      expect(serialized.cardsPlaced).toBe(50);
      expect(serialized.achievementsUnlocked).toContain('first_card');
    });

    it('should deserialize stats', () => {
      const data = {
        totalMoneyEarned: 500,
        cardsPlaced: 25
      };

      stats.deserialize(data);

      expect(stats.totalMoneyEarned).toBe(500);
      expect(stats.cardsPlaced).toBe(25);
    });
  });

  describe('merge', () => {
    it('should merge other statistics', () => {
      const other = new Statistics();
      other.totalMoneyEarned = 1000;
      other.cardsPlaced = 50;

      stats.merge(other);

      expect(stats.totalMoneyEarned).toBe(1000);
      expect(stats.cardsPlaced).toBe(50);
    });

    it('should take maximum for numbers', () => {
      const other = new Statistics();
      stats.mostMoneyHeld = 500;
      other.mostMoneyHeld = 1000;

      stats.merge(other);

      expect(stats.mostMoneyHeld).toBe(1000);
    });

    it('should merge arrays without duplicates', () => {
      const other = new Statistics();
      stats.achievementsUnlocked = ['first_card'];
      other.achievementsUnlocked = ['first_card', 'first_100'];

      stats.merge(other);

      expect(stats.achievementsUnlocked).toHaveLength(2);
    });
  });
});