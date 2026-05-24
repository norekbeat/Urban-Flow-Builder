import { describe, it, expect, beforeEach } from 'vitest';
import { Grid } from '../../src/game/Grid.js';

describe('Grid', () => {
  let grid;

  beforeEach(() => {
    grid = new Grid();
  });

  describe('constructor', () => {
    it('should create an empty grid', () => {
      expect(grid.cells.size).toBe(0);
    });
  });

  describe('set and get', () => {
    it('should store and retrieve a cell', () => {
      const cell = { type: 'residential', x: 0, y: 0 };
      grid.set(0, 0, cell);

      expect(grid.get(0, 0)).toEqual(cell);
    });

    it('should return null for non-existent cell', () => {
      expect(grid.get(999, 999)).toBeNull();
    });

    it('should overwrite existing cell', () => {
      grid.set(0, 0, { type: 'residential' });
      grid.set(0, 0, { type: 'park' });

      expect(grid.get(0, 0).type).toBe('park');
    });
  });

  describe('delete', () => {
    it('should remove a cell', () => {
      grid.set(0, 0, { type: 'residential' });
      grid.delete(0, 0);

      expect(grid.get(0, 0)).toBeNull();
    });
  });

  describe('placeCard', () => {
    it('should place a card occupying 4 cells', () => {
      const card = {
        id: 'test_card',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'park', bonus: false },
          { type: 'commerce', bonus: false },
          { type: 'industry', bonus: false }
        ],
        rotation: 0,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      expect(grid.get(0, 0)).not.toBeNull();
      expect(grid.get(1, 0)).not.toBeNull();
      expect(grid.get(0, 1)).not.toBeNull();
      expect(grid.get(1, 1)).not.toBeNull();
    });

    it('should apply rotation to quadrants', () => {
      const card = {
        id: 'test_card',
        quadrants: [
          { type: 'residential', bonus: false },
          { type: 'park', bonus: false },
          { type: 'commerce', bonus: false },
          { type: 'industry', bonus: false }
        ],
        rotation: 90,
        variant: 'normal'
      };

      grid.placeCard(card, 0, 0);

      const cell = grid.get(0, 0);
      expect(cell.rotation).toBe(90);
    });
  });

  describe('getTotalResidentialCapacity', () => {
    it('should return 0 for empty grid', () => {
      expect(grid.getTotalResidentialCapacity()).toBe(0);
    });

    it('should sum residential cell capacities', () => {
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

      expect(grid.getTotalResidentialCapacity()).toBe(20);
    });
  });

  describe('getTotalJobs', () => {
    it('should return zero jobs for empty grid', () => {
      const jobs = grid.getTotalJobs();

      expect(jobs.commerce).toBe(0);
      expect(jobs.industry).toBe(0);
      expect(jobs.total).toBe(0);
    });

    it('should count commerce jobs', () => {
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

      const jobs = grid.getTotalJobs();
      expect(jobs.commerce).toBe(4);
    });
  });

  describe('getConnectedCells', () => {
    it('should return connected cells of same type', () => {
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

      const cell = grid.get(0, 0);
      const connected = grid.getConnectedCells(cell, 'residential');

      expect(connected.length).toBeGreaterThan(0);
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize and deserialize grid', () => {
      grid.set(0, 0, { type: 'residential' });
      grid.set(1, 0, { type: 'park' });

      const serialized = grid.serialize();
      const newGrid = new Grid();
      newGrid.deserialize(serialized);

      expect(newGrid.get(0, 0).type).toBe('residential');
      expect(newGrid.get(1, 0).type).toBe('park');
    });
  });

  describe('clear', () => {
    it('should remove all cells', () => {
      grid.set(0, 0, { type: 'residential' });
      grid.set(1, 0, { type: 'park' });

      grid.clear();

      expect(grid.cells.size).toBe(0);
    });
  });
});