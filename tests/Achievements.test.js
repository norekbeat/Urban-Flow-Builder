import { describe, it, expect, beforeEach } from 'vitest';
import { Achievements, ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES } from '../../src/game/Achievements.js';

describe('Achievements', () => {
  let achievements;

  beforeEach(() => {
    global.window = { dispatchEvent: () => {} };
    achievements = new Achievements();
  });

  describe('constructor', () => {
    it('should initialize with empty unlocked list', () => {
      expect(achievements.unlocked).toEqual([]);
    });

    it('should initialize with empty progress', () => {
      expect(achievements.progress).toEqual({});
    });
  });

  describe('subscribe', () => {
    it('should add subscriber and return unsubscribe function', () => {
      const callback = () => {};
      const unsubscribe = achievements.subscribe(callback);

      expect(achievements.listeners.has(callback)).toBe(true);

      unsubscribe();
      expect(achievements.listeners.has(callback)).toBe(false);
    });
  });

  describe('checkAchievements', () => {
    it('should return empty array when no achievements unlocked', () => {
      const stats = { cardsPlaced: 0, mostMoneyHeld: 0 };

      const result = achievements.checkAchievements(stats);

      expect(result).toHaveLength(0);
    });

    it('should unlock achievement when condition met', () => {
      const stats = { cardsPlaced: 1, mostMoneyHeld: 0 };

      const result = achievements.checkAchievements(stats);

      expect(result.length).toBeGreaterThan(0);
      expect(achievements.unlocked).toContain('first_card');
    });

    it('should not unlock same achievement twice', () => {
      const stats = { cardsPlaced: 1, mostMoneyHeld: 0 };

      achievements.checkAchievements(stats);
      achievements.checkAchievements(stats);

      expect(achievements.unlocked.filter(a => a === 'first_card')).toHaveLength(1);
    });

    it('should not unlock achievements with unmet conditions', () => {
      const stats = { cardsPlaced: 0, mostMoneyHeld: 50 };

      const result = achievements.checkAchievements(stats);

      expect(achievements.unlocked).toEqual([]);
    });
  });

  describe('getProgress', () => {
    it('should return 0 for unknown achievement', () => {
      const progress = achievements.getProgress('unknown', {});

      expect(progress).toBe(0);
    });

    it('should return 100 when condition met', () => {
      const stats = { cardsPlaced: 1 };

      const progress = achievements.getProgress('first_card', stats);

      expect(progress).toBe(100);
    });

    it('should return 0 when condition not met', () => {
      const stats = { cardsPlaced: 0 };

      const progress = achievements.getProgress('first_card', stats);

      expect(progress).toBe(0);
    });
  });

  describe('getNextAchievement', () => {
    it('should return first locked achievement in category', () => {
      const next = achievements.getNextAchievement('milestone');

      expect(next).toBeDefined();
      expect(achievements.unlocked).not.toContain(next.id);
    });

    it('should return null when all unlocked', () => {
      achievements.unlocked = [...ACHIEVEMENT_CATEGORIES.milestone.achievements];

      const next = achievements.getNextAchievement('milestone');

      expect(next).toBeNull();
    });

    it('should return null for unknown category', () => {
      const next = achievements.getNextAchievement('unknown');

      expect(next).toBeNull();
    });
  });

  describe('getUnlockedByCategory', () => {
    it('should return count of unlocked per category', () => {
      const result = achievements.getUnlockedByCategory();

      expect(result.milestone).toBe(0);
      expect(result.economy).toBe(0);
      expect(result).toHaveProperty('zones');
    });

    it('should count unlocked achievements', () => {
      achievements.unlocked = ['first_card', 'first_100'];

      const result = achievements.getUnlockedByCategory();

      expect(result.milestone).toBe(2);
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize unlocked achievements', () => {
      achievements.unlocked = ['first_card', 'first_100'];

      const serialized = achievements.serialize();

      expect(serialized.unlocked).toEqual(['first_card', 'first_100']);
    });

    it('should deserialize unlocked achievements', () => {
      achievements.deserialize({ unlocked: ['first_card'] });

      expect(achievements.unlocked).toContain('first_card');
    });

    it('should handle null data', () => {
      achievements.deserialize(null);

      expect(achievements.unlocked).toEqual([]);
      expect(achievements.progress).toEqual({});
    });
  });

  describe('reset', () => {
    it('should clear unlocked and progress', () => {
      achievements.unlocked = ['first_card'];
      achievements.progress = { some_achievement: 50 };

      achievements.reset();

      expect(achievements.unlocked).toEqual([]);
      expect(achievements.progress).toEqual({});
    });
  });
});

describe('ACHIEVEMENTS', () => {
  it('should have required achievements', () => {
    expect(ACHIEVEMENTS.first_card).toBeDefined();
    expect(ACHIEVEMENTS.first_100).toBeDefined();
    expect(ACHIEVEMENTS.first_prestige).toBeDefined();
  });

  it('should have name and description for each', () => {
    for (const [id, achievement] of Object.entries(ACHIEVEMENTS)) {
      expect(achievement.name).toBeDefined();
      expect(achievement.description).toBeDefined();
      expect(achievement.id).toBe(id);
    }
  });

  it('should have unlockCondition function or condition string', () => {
    for (const [id, achievement] of Object.entries(ACHIEVEMENTS)) {
      expect(achievement.unlockCondition || achievement.condition).toBeTruthy();
    }
  });
});

describe('ACHIEVEMENT_CATEGORIES', () => {
  it('should have all required categories', () => {
    expect(ACHIEVEMENT_CATEGORIES.milestone).toBeDefined();
    expect(ACHIEVEMENT_CATEGORIES.economy).toBeDefined();
    expect(ACHIEVEMENT_CATEGORIES.population).toBeDefined();
    expect(ACHIEVEMENT_CATEGORIES.zones).toBeDefined();
  });

  it('should have achievements array in each category', () => {
    for (const [key, category] of Object.entries(ACHIEVEMENT_CATEGORIES)) {
      expect(Array.isArray(category.achievements)).toBe(true);
      expect(category.achievements.length).toBeGreaterThan(0);
    }
  });
});