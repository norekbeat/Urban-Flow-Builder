import { describe, it, expect, beforeEach } from 'vitest';
import { UPGRADES, getUpgradeCost, canBuyUpgrade, getUpgradeEffect, getAllUpgrades, getUnlockedUpgrades } from '../../src/game/Upgrades.js';

describe('Upgrades', () => {
  describe('UPGRADES constant', () => {
    it('should have warehouse upgrade', () => {
      expect(UPGRADES.warehouse).toBeDefined();
      expect(UPGRADES.warehouse.name).toBe('Almacén municipal');
    });

    it('should have all required upgrades', () => {
      const required = ['warehouse', 'disasterInsurance', 'antiCorruption', 'warehouseExpand', 'repairDept', 'taxRate', 'popGrowth', 'cardRarity', 'adjacencyBonus'];

      required.forEach(id => {
        expect(UPGRADES[id]).toBeDefined();
      });
    });

    it('should have correct structure for each upgrade', () => {
      for (const [id, upgrade] of Object.entries(UPGRADES)) {
        expect(upgrade.id).toBe(id);
        expect(upgrade.name).toBeDefined();
        expect(upgrade.description).toBeDefined();
        expect(upgrade.baseCost).toBeGreaterThan(0);
        expect(upgrade.maxLevel).toBeGreaterThan(0);
        expect(upgrade.effect).toBeDefined();
        expect(upgrade.costMultiplier).toBeGreaterThan(0);
      }
    });
  });

  describe('getUpgradeCost', () => {
    it('should return base cost at level 0', () => {
      const cost = getUpgradeCost('warehouse', 0);

      expect(cost).toBe(100);
    });

    it('should increase cost with level', () => {
      const cost1 = getUpgradeCost('warehouse', 1);
      const cost2 = getUpgradeCost('warehouse', 2);

      expect(cost2).toBeGreaterThan(cost1);
    });

    it('should return Infinity at max level', () => {
      const cost = getUpgradeCost('warehouse', 3);

      expect(cost).toBe(Infinity);
    });

    it('should return Infinity for unknown upgrade', () => {
      const cost = getUpgradeCost('unknown', 0);

      expect(cost).toBe(Infinity);
    });
  });

  describe('canBuyUpgrade', () => {
    it('should return true when enough money', () => {
      expect(canBuyUpgrade('warehouse', 0, 100)).toBe(true);
    });

    it('should return false when not enough money', () => {
      expect(canBuyUpgrade('warehouse', 0, 50)).toBe(false);
    });

    it('should return false at max level', () => {
      expect(canBuyUpgrade('warehouse', 3, 10000)).toBe(false);
    });
  });

  describe('getUpgradeEffect', () => {
    it('should return decay reduction for warehouse', () => {
      const effect = getUpgradeEffect('warehouse', 2);

      expect(effect.decayReduction).toBeDefined();
      expect(effect.decayReduction).toBe(0.03);
    });

    it('should return disaster immunity for insurance', () => {
      const effect = getUpgradeEffect('disasterInsurance', 1);

      expect(effect.disasterImmunity).toBe(true);
    });

    it('should return empty object for unknown upgrade', () => {
      const effect = getUpgradeEffect('unknown', 0);

      expect(effect).toEqual({});
    });
  });

  describe('getAllUpgrades', () => {
    it('should return array of all upgrades', () => {
      const upgrades = getAllUpgrades();

      expect(Array.isArray(upgrades)).toBe(true);
      expect(upgrades.length).toBe(Object.keys(UPGRADES).length);
    });
  });

  describe('getUnlockedUpgrades', () => {
    it('should return array of upgrade ids', () => {
      const unlocks = getUnlockedUpgrades(0);

      expect(Array.isArray(unlocks)).toBe(true);
      expect(unlocks.length).toBeGreaterThan(0);
    });

    it('should return same upgrades for different prestige levels', () => {
      const unlocks0 = getUnlockedUpgrades(0);
      const unlocks1 = getUnlockedUpgrades(1);
      const unlocks2 = getUnlockedUpgrades(2);

      expect(unlocks0).toEqual(unlocks1);
      expect(unlocks1).toEqual(unlocks2);
    });
  });
});