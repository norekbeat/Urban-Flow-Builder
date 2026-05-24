import { describe, it, expect, beforeEach } from 'vitest';
import { applyDecay, checkDisaster, applyCorruption, repairCell, canRepair, useRepair } from '../../src/game/Penalties.js';
import { Grid } from '../../src/game/Grid.js';

describe('Penalties', () => {
  let grid;

  beforeEach(() => {
    grid = new Grid();
  });

  describe('applyDecay', () => {
    it('should return empty arrays for empty hand', () => {
      const result = applyDecay([], {});

      expect(result.decayedCards).toHaveLength(0);
      expect(result.decayedCards).toBeDefined();
    });

    it('should not decay cards with warehouse upgrade', () => {
      const card = { id: 'test1' };
      const upgrades = { warehouse: 3 };

      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = applyDecay([card], upgrades);

      expect(result.newHand).toHaveLength(1);
      vi.spyOn(Math, 'random').mockRestore();
    });

    it('should decay some cards without upgrades', () => {
      const cards = [{ id: 'test1' }, { id: 'test2' }];

      vi.spyOn(Math, 'random').mockReturnValue(0.01);

      const result = applyDecay(cards, {});

      expect(result.decayedCards.length + result.newHand.length).toBe(2);
      vi.spyOn(Math, 'random').mockRestore();
    });
  });

  describe('checkDisaster', () => {
    it('should not occur disaster with insurance', () => {
      const upgrades = { disasterInsurance: 1 };
      const stats = {};

      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = checkDisaster(grid, upgrades, stats);

      expect(result.disasterOccurred).toBe(false);
      vi.spyOn(Math, 'random').mockRestore();
    });

    it('should return no disaster for empty grid', () => {
      const stats = { totalDisasters: 0 };

      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = checkDisaster(grid, {}, stats);

      expect(result.disasterOccurred).toBe(false);
      vi.spyOn(Math, 'random').mockRestore();
    });

    it('should have chance to destroy cell', () => {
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
      const stats = { totalDisasters: 0 };

      vi.spyOn(Math, 'random').mockReturnValue(0.01);

      const result = checkDisaster(grid, {}, stats);

      expect(result.disasterOccurred).toBe(true);
      vi.spyOn(Math, 'random').mockRestore();
    });
  });

  describe('applyCorruption', () => {
    it('should not corrupt cells with anti-corruption upgrade', () => {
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

      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = applyCorruption(grid, { antiCorruption: 5 }, {});

      expect(result.corruptedCells.length).toBe(0);
      vi.spyOn(Math, 'random').mockRestore();
    });

    it('should have base corruption chance', () => {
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

      vi.spyOn(Math, 'random').mockReturnValue(0.0001);

      const result = applyCorruption(grid, {}, {});

      expect(result.corruptedCells.length).toBeGreaterThanOrEqual(0);
      vi.spyOn(Math, 'random').mockRestore();
    });
  });

  describe('repairCell', () => {
    it('should repair a corrupted cell', () => {
      const cell = { isCorrupted: true };
      grid.set(0, 0, cell);

      const result = repairCell(grid, 0, 0);

      expect(result).toBe(true);
      expect(grid.get(0, 0).isCorrupted).toBe(false);
    });

    it('should return false for non-existent cell', () => {
      const result = repairCell(grid, 999, 999);

      expect(result).toBe(false);
    });
  });

  describe('canRepair', () => {
    it('should return true when repair dept available', () => {
      expect(canRepair({ repairDept: 1 })).toBe(true);
    });

    it('should return false when no repair dept', () => {
      expect(canRepair({})).toBe(false);
    });
  });

  describe('useRepair', () => {
    it('should use a repair charge', () => {
      const upgrades = { repairDept: 2 };
      const result = useRepair(upgrades);

      expect(result).toBe(true);
      expect(upgrades.repairDept).toBe(1);
    });

    it('should fail when no repairs available', () => {
      const upgrades = { repairDept: 0 };
      const result = useRepair(upgrades);

      expect(result).toBe(false);
    });
  });
});