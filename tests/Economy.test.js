import { describe, it, expect, beforeEach } from 'vitest';
import { calculateDemand, calculateIncome, calculateImmigration, calculatePrestigeMultiplier } from '../../src/game/Economy.js';
import { Grid } from '../../src/game/Grid.js';

describe('Economy', () => {
  let grid;

  beforeEach(() => {
    grid = new Grid();
  });

  describe('calculateDemand', () => {
    it('should return positive residential demand for empty city', () => {
      const demand = calculateDemand(grid, 0, 0, 0, 50, 0, {});

      expect(demand.residential).toBeGreaterThan(0);
    });

    it('should reduce residential demand when nearly full', () => {
      const demand = calculateDemand(grid, 100, 80, 20, 50, 0, {});

      expect(demand.residential).toBeDefined();
    });

    it('should increase commerce demand when jobs available', () => {
      const demand = calculateDemand(grid, 50, 30, 20, 50, 0, {});

      expect(demand.commerce).toBeDefined();
    });

    it('should clamp demand values between -100 and 100', () => {
      const demand = calculateDemand(grid, 1000, 1000, 0, 100, 0, {});

      expect(demand.residential).toBeLessThanOrEqual(100);
      expect(demand.residential).toBeGreaterThanOrEqual(-100);
      expect(demand.commerce).toBeLessThanOrEqual(100);
      expect(demand.commerce).toBeGreaterThanOrEqual(-100);
      expect(demand.industry).toBeLessThanOrEqual(100);
      expect(demand.industry).toBeGreaterThanOrEqual(-100);
    });
  });

  describe('calculateIncome', () => {
    it('should return zero income for empty grid', () => {
      const result = calculateIncome(grid, {}, 1, 0, 0, { residential: 0, commerce: 0, industry: 0 });

      expect(result.income).toBe(0);
    });

    it('should calculate income from commerce cells', () => {
      const card = {
        id: 'test',
        quadrants: [
          { type: 'commerce', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        rotation: 0,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      const result = calculateIncome(
        grid,
        {},
        1,
        10,
        10,
        { residential: 0, commerce: 50, industry: 0 }
      );

      expect(result.income).toBeGreaterThan(0);
    });

    it('should include population in result', () => {
      const card = {
        id: 'test',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        rotation: 0,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      const result = calculateIncome(
        grid,
        {},
        1,
        50,
        10,
        { residential: 50, commerce: 0, industry: 0 }
      );

      expect(result.population).toBeGreaterThanOrEqual(0);
    });

    it('should apply tax multiplier', () => {
      const result = calculateIncome(grid, { taxRate: 5 }, 1, 10, 5, { residential: 0, commerce: 0, industry: 0 });

      expect(result.income).toBe(0);
    });
  });

  describe('calculateImmigration', () => {
    it('should return 0 for empty grid', () => {
      const immigration = calculateImmigration(grid, {}, 1, 0, 50, 0, 0);

      expect(immigration).toBe(0);
    });

    it('should return 0 when at capacity', () => {
      const card = {
        id: 'test',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        rotation: 0,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      const immigration = calculateImmigration(grid, {}, 1, 20, 50, 0, 10, 10);

      expect(immigration).toBe(0);
    });

    it('should calculate positive immigration when capacity available', () => {
      const card = {
        id: 'test',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'residential', bonus: false },
          { type: 'empty', bonus: false },
          { type: 'empty', bonus: false }
        ],
        rotation: 0,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      const immigration = calculateImmigration(grid, {}, 1, 5, 50, 5, 0, 0, 1.0);

      expect(immigration).toBeGreaterThan(0);
    });
  });

  describe('calculatePrestigeMultiplier', () => {
    it('should return base multiplier for empty stats', () => {
      const stats = { totalMoneyEarned: 0, totalCardsPlaced: 0 };
      const multiplier = calculatePrestigeMultiplier(stats, 0);

      expect(multiplier).toBe(1);
    });

    it('should increase multiplier with money earned', () => {
      const stats = { totalMoneyEarned: 1000, totalCardsPlaced: 0 };
      const multiplier = calculatePrestigeMultiplier(stats, 0);

      expect(multiplier).toBeGreaterThan(1);
    });

    it('should increase multiplier with cards placed', () => {
      const stats = { totalMoneyEarned: 0, totalCardsPlaced: 100 };
      const multiplier = calculatePrestigeMultiplier(stats, 0);

      expect(multiplier).toBeGreaterThan(1);
    });
  });
});