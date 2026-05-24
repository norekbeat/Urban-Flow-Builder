import { Grid } from '../src/game/Grid.js';
import { generateCard, calculatePrice } from '../src/game/Shop.js';
import { calculateIncome, calculateDemand, calculateImmigration, calculatePrestigeMultiplier } from '../src/game/Economy.js';
import { applyDecay, checkDisaster, applyCorruption } from '../src/game/Penalties.js';
import { UPGRADES, getUpgradeCost, canBuyUpgrade, getAllUpgrades } from '../src/game/Upgrades.js';
import { TIER_DEFINITIONS } from '../src/game/Terrain.js';
import { CARD_VARIANTS } from '../src/game/CardVariants.js';
import { Statistics } from '../src/game/Statistics.js';
import { ACHIEVEMENTS, Achievements } from '../src/game/Achievements.js';
import { CollectionSystem, CARD_SETS } from '../src/game/CollectionSystem.js';
import { MetaProgression } from '../src/game/MetaProgression.js';

const TICKS = 1000;
const INITIAL_MONEY = 100;

class SimulationError extends Error {
  constructor(message, context = {}) {
    super(message);
    this.name = 'SimulationError';
    this.context = context;
  }
}

class GameSimulation {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.anomalies = [];

    this.grid = new Grid();
    this.hand = [];
    this.money = INITIAL_MONEY;
    this.citizens = 0;
    this.employed = 0;
    this.unemployed = 0;
    this.happiness = 0;
    this.pollution = 0;

    this.upgrades = {};
    this.prestigeCount = 0;
    this.prestigeMultiplier = 1.0;

    this.stats = new Statistics();
    this.achievements = new Achievements();
    this.collection = new CollectionSystem();
    this.metaProgression = new MetaProgression();

    this.tick = 0;
    this.ticksCompleted = 0;

    this.lastTaxTick = 0;
    this.lastPopGrowthTick = 0;
    this.lastDecayTick = 0;
    this.lastDisasterTick = 0;
    this.lastCorruptionTick = 0;

    this.totalIncomeEarned = 0;
    this.totalSpent = 0;
  }

  logError(msg, context = {}) {
    this.errors.push({ tick: this.tick, message: msg, context });
  }

  logWarning(msg, context = {}) {
    this.warnings.push({ tick: this.tick, message: msg, context });
  }

  logAnomaly(msg, context = {}) {
    this.anomalies.push({ tick: this.tick, message: msg, context });
  }

  checkResourceConsistency() {
    if (!Number.isFinite(this.money)) {
      this.logError('Money is not finite', { money: this.money });
      return false;
    }
    if (this.money < 0) {
      this.logError('Negative money detected', { money: this.money });
      return false;
    }
    if (this.money > 1e15) {
      this.logAnomaly('Unrealistic money value', { money: this.money });
    }
    if (!Number.isFinite(this.citizens)) {
      this.logError('Citizens is not finite', { citizens: this.citizens });
      return false;
    }
    if (this.citizens < 0) {
      this.logError('Negative citizens detected', { citizens: this.citizens });
      return false;
    }
    return true;
  }

  checkGridConsistency() {
    const cells = this.grid.getAllCells();
    for (const cell of cells) {
      if (!cell.type || !['residential', 'park', 'commerce', 'industry', 'empty'].includes(cell.type)) {
        this.logError('Invalid cell type', { cell });
        return false;
      }
      if (cell.gridX === undefined || cell.gridY === undefined) {
        this.logError('Cell missing coordinates', { cell });
        return false;
      }
      if (cell.capacity < 0 || !Number.isFinite(cell.capacity)) {
        this.logAnomaly('Invalid cell capacity', { cell });
      }
      if (cell.workers < 0 || !Number.isFinite(cell.workers)) {
        this.logAnomaly('Invalid cell workers', { cell });
      }
      if (cell.citizens < 0 || !Number.isFinite(cell.citizens)) {
        this.logAnomaly('Invalid cell citizens', { cell });
      }
    }
    return true;
  }

  buyCard() {
    try {
      if (!this.hand) this.hand = [];
      if (!this.upgrades) this.upgrades = {};

      const tierRoll = Math.random();
      let tier = 'common';
      let cumulative = 0;
      for (const [tierName, def] of Object.entries(TIER_DEFINITIONS)) {
        cumulative += def.probability;
        if (tierRoll < cumulative) {
          tier = tierName;
          break;
        }
      }

      const price = calculatePrice(tier, this.stats.cardsPlaced, this.upgrades);

      if (this.money >= price) {
        const card = generateCard(tier);
        this.hand.push(card);
        this.money -= price;
        this.totalSpent += price;
        this.stats.trackCardAction('bought', tier);
        this.stats.trackMoney(price, 'spent');
        this.collection.trackCard(card);
      }
    } catch (e) {
      this.logError('Error buying card', { error: e.message, stack: e.stack });
    }
  }

  rotateCard(card) {
    try {
      if (!card) return;
      card.rotation = ((card.rotation || 0) + 90) % 360;
      this.stats.trackCardAction('rotated', card.tier);
    } catch (e) {
      this.logError('Error rotating card', { error: e.message });
    }
  }

  placeCard(card) {
    try {
      if (!card) return false;
      if (!this.hand) this.hand = [];
      if (this.hand.length === 0) return false;

      const gridX = Math.floor(Math.random() * 20) - 10;
      const gridY = Math.floor(Math.random() * 20) - 10;

      this.grid.placeCard(card, gridX, gridY);

      const handIndex = this.hand.indexOf(card);
      if (handIndex > -1) {
        this.hand.splice(handIndex, 1);
      }

      this.stats.cardsPlaced++;
      this.stats.trackCardAction('placed', card.tier);

      try {
        this.achievements.checkAchievements(this.stats.serialize());
      } catch (e) {
        // Window may not be defined in Node.js environment
      }

      return true;
    } catch (e) {
      this.logError('Error placing card', { error: e.message, card });
      return false;
    }
  }

  runTaxCollection() {
    try {
      const demand = calculateDemand(this.grid, this.citizens, this.employed, this.unemployed, this.happiness, this.pollution, this.upgrades);
      const incomeResult = calculateIncome(this.grid, this.upgrades, this.prestigeMultiplier, this.citizens, this.employed, demand);

      if (!Number.isFinite(incomeResult.income)) {
        this.logError('Non-finite income calculated', { income: incomeResult.income });
        incomeResult.income = 0;
      }
      if (incomeResult.income < 0) {
        this.logAnomaly('Negative income calculated', { income: incomeResult.income });
        incomeResult.income = 0;
      }

      this.money += incomeResult.income;
      this.totalIncomeEarned += incomeResult.income;
      this.happiness = incomeResult.happiness;
      this.pollution = incomeResult.pollution;
      this.citizens = incomeResult.population;
      this.employed = incomeResult.employed;
      this.unemployed = Math.max(0, this.citizens - this.employed);

      this.stats.trackMoney(incomeResult.income, 'earned');
      this.stats.updatePopulationStats(this.citizens, this.stats.peakPopulation);

      this.checkResourceConsistency();
    } catch (e) {
      this.logError('Error in tax collection', { error: e.message });
    }
  }

  runPopulationGrowth() {
    try {
      const demand = calculateDemand(this.grid, this.citizens, this.employed, this.unemployed, this.happiness, this.pollution, this.upgrades);
      const immigration = calculateImmigration(this.grid, this.upgrades, this.prestigeMultiplier, this.citizens, this.happiness, this.pollution, this.employed, this.unemployed);

      if (!Number.isFinite(immigration)) {
        this.logError('Non-finite immigration calculated', { immigration });
        return;
      }
      if (immigration < 0) {
        this.logAnomaly('Negative immigration calculated', { immigration });
        return;
      }

      const oldCitizens = this.citizens;
      this.citizens += immigration;

      if (this.citizens > this.stats.peakPopulation) {
        this.stats.peakPopulation = this.citizens;
      }
      this.stats.totalCitizensEver += immigration;

      this.checkResourceConsistency();
    } catch (e) {
      this.logError('Error in population growth', { error: e.message });
    }
  }

  runDecayCheck() {
    try {
      if (!this.hand) this.hand = [];
      if (!this.upgrades) this.upgrades = {};

      const result = applyDecay(this.hand, this.upgrades);

      if (result.decayedCards) {
        for (const card of result.decayedCards) {
          this.stats.cardsDecayed++;
          this.stats.trackCardAction('decayed', card.tier);
        }
      }

      this.hand = result.newHand || [];
    } catch (e) {
      this.logError('Error in decay check', { error: e.message });
    }
  }

  runDisasterCheck() {
    try {
      if (!this.grid) this.grid = new Grid();
      if (!this.upgrades) this.upgrades = {};
      if (!this.stats) this.stats = { totalDisasters: 0 };

      const result = checkDisaster(this.grid, this.upgrades, this.stats.serialize ? this.stats.serialize() : { totalDisasters: 0 });

      if (result.disasterOccurred) {
        this.stats.totalDisasters = (this.stats.totalDisasters || 0) + 1;
        this.logWarning('Disaster occurred', { destroyedCell: result.destroyedCell });
      }
    } catch (e) {
      this.logError('Error in disaster check', { error: e.message });
    }
  }

  runCorruptionCheck() {
    try {
      if (!this.hand) this.hand = [];
      if (!this.upgrades) this.upgrades = {};
      if (!this.stats) this.stats = { totalCorruptions: 0 };

      const result = applyCorruption(this.grid, this.upgrades, this.stats.serialize ? this.stats.serialize() : { totalCorruptions: 0 });

      if (result.corruptedCells && result.corruptedCells.length > 0) {
        this.stats.totalCorruptions = (this.stats.totalCorruptions || 0) + result.corruptedCells.length;
        this.logWarning('Corruption occurred', { count: result.corruptedCells.length });
      }
    } catch (e) {
      this.logError('Error in corruption check', { error: e.message });
    }
  }

  tryBuyUpgrade() {
    try {
      const availableUpgrades = getAllUpgrades();
      const affordableUpgrades = availableUpgrades.filter(u => {
        const currentLevel = this.upgrades[u.id] || 0;
        return canBuyUpgrade(u.id, currentLevel, this.money);
      });

      if (affordableUpgrades.length > 0 && Math.random() < 0.3) {
        const upgrade = affordableUpgrades[Math.floor(Math.random() * affordableUpgrades.length)];
        const currentLevel = this.upgrades[upgrade.id] || 0;
        const cost = getUpgradeCost(upgrade.id, currentLevel);

        if (this.money >= cost) {
          this.money -= cost;
          this.totalSpent += cost;
          this.upgrades[upgrade.id] = currentLevel + 1;
          this.stats.upgradesBought++;
          this.stats.upgradeLevelsTotal++;
          this.stats.trackUpgradeBought();
          this.stats.trackMoney(cost, 'spent');
        }
      }
    } catch (e) {
      this.logError('Error buying upgrade', { error: e.message });
    }
  }

  tryPrestige() {
    try {
      const stats = this.stats.serialize();
      const multiplier = calculatePrestigeMultiplier(stats, this.prestigeCount);

      if (this.stats.cardsPlaced >= 50 && this.stats.totalMoneyEarned >= 1000 && Math.random() < 0.01) {
        this.prestigeMultiplier = multiplier;
        this.prestigeCount++;
        this.stats.prestigeCount++;
        this.stats.trackPrestige(multiplier);

        this.grid.clear();
        this.hand = [];
        this.citizens = 0;
        this.employed = 0;
        this.unemployed = 0;
        this.upgrades = {};
        this.stats.cardsPlaced = 0;

        this.logWarning('Prestige performed', { multiplier, prestigeCount: this.prestigeCount });
      }
    } catch (e) {
      this.logError('Error in prestige', { error: e.message });
    }
  }

  tickInterval() {
    return 1;
  }

  runTick() {
    this.tick++;

    try {
      if (Math.random() < 0.15) {
        this.buyCard();
      }

      if (this.hand && this.hand.length > 0) {
        if (Math.random() < 0.3) {
          const randomIndex = Math.floor(Math.random() * this.hand.length);
          this.rotateCard(this.hand[randomIndex]);
        }

        if (Math.random() < 0.2) {
          const randomIndex = Math.floor(Math.random() * this.hand.length);
          this.placeCard(this.hand[randomIndex]);
        }
      }

      if (this.tick - this.lastTaxTick >= 10) {
        this.runTaxCollection();
        this.lastTaxTick = this.tick;
      }

      if (this.tick - this.lastPopGrowthTick >= 30) {
        this.runPopulationGrowth();
        this.lastPopGrowthTick = this.tick;
      }

      if (this.tick - this.lastDecayTick >= 60) {
        this.runDecayCheck();
        this.lastDecayTick = this.tick;
      }

      if (this.tick - this.lastDisasterTick >= 300) {
        this.runDisasterCheck();
        this.lastDisasterTick = this.tick;
      }

      if (this.tick - this.lastCorruptionTick >= 90) {
        this.runCorruptionCheck();
        this.lastCorruptionTick = this.tick;
      }

      if (Math.random() < 0.05) {
        this.tryBuyUpgrade();
      }

      if (Math.random() < 0.01) {
        this.tryPrestige();
      }

      if (this.grid) {
        this.checkGridConsistency();
      }
    } catch (e) {
      this.logError('Error in tick', { tick: this.tick, error: e.message });
    }

    this.ticksCompleted = this.tick;
  }

  run() {
    console.log(`Starting simulation for ${TICKS} ticks...`);
    console.log('=' .repeat(60));

    const startTime = Date.now();

    for (let i = 0; i < TICKS; i++) {
      this.runTick();

      if (i % 100 === 0) {
        console.log(`Progress: ${i}/${TICKS} ticks (${this.ticksCompleted} completed)`);
      }
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    this.generateReport(duration);
  }

  generateReport(duration) {
    console.log('\n');
    console.log('='.repeat(60));
    console.log('SIMULATION REPORT');
    console.log('='.repeat(60));

    console.log('\n--- SIMULATION INFO ---');
    console.log(`Ticks completed: ${this.ticksCompleted}`);
    console.log(`Duration: ${duration}ms (${(duration / 1000).toFixed(2)}s)`);
    console.log(`Ticks per second: ${(this.ticksCompleted / (duration / 1000)).toFixed(2)}`);

    console.log(`\n--- ERRORS (${this.errors.length}) ---`);
    if (this.errors.length === 0) {
      console.log('No errors detected!');
    } else {
      this.errors.forEach((err, i) => {
        console.log(`  ${i + 1}. [Tick ${err.tick}] ${err.message}`);
        if (err.context && Object.keys(err.context).length > 0) {
          console.log(`     Context: ${JSON.stringify(err.context)}`);
        }
      });
    }

    console.log(`\n--- WARNINGS (${this.warnings.length}) ---`);
    if (this.warnings.length === 0) {
      console.log('No warnings generated!');
    } else {
      this.warnings.forEach((warn, i) => {
        console.log(`  ${i + 1}. [Tick ${warn.tick}] ${warn.message}`);
      });
    }

    console.log(`\n--- ANOMALIES (${this.anomalies.length}) ---`);
    if (this.anomalies.length === 0) {
      console.log('No anomalies detected!');
    } else {
      this.anomalies.forEach((ano, i) => {
        console.log(`  ${i + 1}. [Tick ${ano.tick}] ${ano.message}`);
      });
    }

    console.log('\n--- FINAL RESOURCE STATE ---');
    console.log(`Money: ${this.money.toFixed(2)}`);
    console.log(`Total Income Earned: ${this.totalIncomeEarned.toFixed(2)}`);
    console.log(`Total Spent: ${this.totalSpent.toFixed(2)}`);
    console.log(`Citizens: ${this.citizens}`);
    console.log(`Employed: ${this.employed}`);
    console.log(`Unemployed: ${this.unemployed}`);
    console.log(`Happiness: ${this.happiness.toFixed(2)}`);
    console.log(`Pollution: ${this.pollution.toFixed(2)}`);
    console.log(`Prestige Multiplier: ${this.prestigeMultiplier.toFixed(4)}`);
    console.log(`Prestige Count: ${this.prestigeCount}`);

    console.log('\n--- FINAL GRID STATE ---');
    const cells = this.grid.getAllCells();
    console.log(`Total cells: ${cells.length}`);

    const typeCount = {};
    for (const cell of cells) {
      typeCount[cell.type] = (typeCount[cell.type] || 0) + 1;
    }
    for (const [type, count] of Object.entries(typeCount)) {
      console.log(`  ${type}: ${count}`);
    }

    console.log('\n--- HAND STATE ---');
    const handSize = this.hand ? this.hand.length : 0;
    console.log(`Cards in hand: ${handSize}`);
    if (this.hand) {
      for (const card of this.hand) {
        console.log(`  - ${card.tier} card (rotation: ${card.rotation}°)`);
      }
    }

    console.log('\n--- UPGRADES ---');
    for (const [id, level] of Object.entries(this.upgrades)) {
      const upgrade = UPGRADES[id];
      if (upgrade) {
        console.log(`  ${upgrade.name}: Level ${level}`);
      }
    }
    if (Object.keys(this.upgrades).length === 0) {
      console.log('  No upgrades purchased');
    }

    console.log('\n--- STATISTICS ---');
    const stats = this.stats.serialize();
    console.log(`Cards bought: ${stats.cardsBought}`);
    console.log(`Cards placed: ${stats.cardsPlaced}`);
    console.log(`Cards decayed: ${stats.cardsDecayed}`);
    console.log(`Cards rotated: ${stats.cardsRotated}`);
    console.log(`Total disasters: ${stats.totalDisasters || 0}`);
    console.log(`Total corruptions: ${stats.totalCorruptions || 0}`);
    console.log(`Zones destroyed: ${stats.zonesDestroyed}`);
    console.log(`Upgrades bought: ${stats.upgradesBought}`);
    console.log(`Peak population: ${stats.peakPopulation}`);
    console.log(`Total money earned: ${stats.totalMoneyEarned.toFixed(2)}`);
    console.log(`Total money spent: ${stats.totalMoneySpent.toFixed(2)}`);

    console.log('\n--- ACHIEVEMENTS ---');
    const unlockedAchievements = this.achievements.unlocked;
    console.log(`Unlocked: ${unlockedAchievements.length}`);
    if (unlockedAchievements.length > 0) {
      unlockedAchievements.forEach(id => {
        const achievement = ACHIEVEMENTS[id];
        if (achievement) {
          console.log(`  - ${achievement.name}: ${achievement.description}`);
        }
      });
    }

    console.log('\n--- COLLECTION ---');
    const collectionSummary = this.collection.getCollectionSummary();
    console.log(`Total cards collected: ${collectionSummary.totalCardsCollected}`);
    console.log(`Sets completed: ${collectionSummary.setsCompleted}/${collectionSummary.totalSets}`);
    console.log(`Variants: Normal=${collectionSummary.variants.normal}, Silver=${collectionSummary.variants.silver}, Gold=${collectionSummary.variants.gold}`);

    console.log('\n--- META PROGRESSION ---');
    const levelProgress = this.metaProgression.getLevelProgress();
    console.log(`Account Level: ${levelProgress.level}`);
    console.log(`Total XP: ${levelProgress.totalXP}`);

    console.log('\n--- VALIDATION SUMMARY ---');
    const hasErrors = this.errors.length > 0;
    const hasAnomalies = this.anomalies.length > 0;

    if (!hasErrors && !hasAnomalies) {
      console.log('✓ Simulation completed with no errors or anomalies!');
    } else if (!hasErrors && hasAnomalies) {
      console.log('⚠ Simulation completed with anomalies (but no errors)');
    } else {
      console.log('✗ Simulation completed with errors');
    }

    console.log('\n' + '='.repeat(60));
  }
}

const simulation = new GameSimulation();
simulation.run();
