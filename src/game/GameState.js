import { Grid } from './Grid.js';
import { generateCard, calculatePrice, getTierDisplayInfo } from './Shop.js';
import { calculateDemand, calculateIncome, calculateImmigration, calculatePrestigeMultiplier } from './Economy.js';
import { applyDecay, checkDisaster, applyCorruption } from './Penalties.js';
import { UPGRADES, getUpgradeCost, canBuyUpgrade, getUpgradeEffect } from './Upgrades.js';
import { TIER_DEFINITIONS } from './Terrain.js';
import { Statistics } from './Statistics.js';
import { Achievements, achievements } from './Achievements.js';
import { MetaProgression } from './MetaProgression.js';
import { VisualEvolution } from './VisualEvolution.js';
import { DailyChallenges } from './DailyChallenges.js';
import { EventScheduler } from './EventScheduler.js';
import { CollectionSystem, collectionSystem } from './CollectionSystem.js';
import { SPECIAL_BUILDINGS, SpecialBuildingsManager, rotateMatrix } from './SpecialBuildings.js';

const SAVE_KEY = 'citybuilder_save';
const SAVE_VERSION = 3;

export class GameState {
  constructor() {
    this.timeScale = 1;
    this.calendar = { day: 1, month: 1, year: 1 };
    this.resources = {
      money: 500,
      population: 0,
      commerce: 0,
      industry: 0,
      happiness: 0
    };

    this.citizens = 0;
    this.employed = 0;
    this.unemployed = 0;
    this.pollution = 0;

    this.demand = {
      residential: 0,
      commerce: 0,
      industry: 0
    };

    this.grid = new Grid();
    this.camera = { x: 0, y: 0, zoom: 1 };

    this.hand = [];
    this.shop = { card: null, price: 0, tier: 'common' };

    this.upgrades = {
      warehouse: 0,
      disasterInsurance: 0,
      antiCorruption: 0,
      warehouseExpand: 0,
      repairDept: 0,
      taxRate: 0,
      popGrowth: 0,
      cardRarity: 0,
      adjacencyBonus: 0
    };

    this.prestige = {
      count: 0,
      multiplier: 1.0,
      uniqueUnlocks: []
    };

    this.stats = {
      totalMoneyEarned: 0,
      totalCardsPlaced: 0,
      totalDisasters: 0,
      totalCorruptions: 0,
      startTime: Date.now(),
      lastSaveTime: Date.now()
    };

    this.unlocks = {
      uncommon: false,
      rare: false,
      epic: false,
      legendary: false,
      adjacencyBonus: false
    };

    this.rates = {
      moneyPerSec: 0,
      popPerSec: 0,
      immigrationPerSec: 0
    };

    this.listeners = new Set();
    this.intervals = [];

    this.statistics = new Statistics();
    this.achievements = new Achievements();
    this.metaProgression = new MetaProgression();
    this.visualEvolution = new VisualEvolution();
    this.dailyChallenges = new DailyChallenges();
    this.eventScheduler = new EventScheduler();
    this.collectionSystem = collectionSystem;
    this.specialBuildings = new SpecialBuildingsManager();
    this.cityId = null;

    this._setupGameLoops();
    this._setupVisibilityListener();
    this.refreshShop();
    
    this.dailyChallenges.checkAndResetDaily();
    this.eventScheduler.checkForNewEvents();

    this.specialBuildings.addPurchased('town_hall');
  }

  _setupGameLoops() {
    for (const interval of this.intervals) {
      clearInterval(interval);
    }
    this.intervals = [];

    if (this.timeScale > 0) {
      this.intervals.push(setInterval(() => this._tickCalendar(), 2000 / this.timeScale));
      this.intervals.push(setInterval(() => this._growPopulation(), 30000 / this.timeScale));
      this.intervals.push(setInterval(() => this._applyDecay(), 60000 / this.timeScale));
      this.intervals.push(setInterval(() => this._checkDisaster(), 300000 / this.timeScale));
      this.intervals.push(setInterval(() => this._applyCorruption(), 90000 / this.timeScale));
      this.intervals.push(setInterval(() => this._autoSave(), 30000 / this.timeScale));
      this.intervals.push(setInterval(() => this._updateRates(), 1000 / this.timeScale));
      this.intervals.push(setInterval(() => this._tickEvolution(), 1000 / this.timeScale));
      this.intervals.push(setInterval(() => this._updateChallengesAndEvents(), 1000 / this.timeScale));
    }
  }

  _setupVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this._saveGame();
      } else {
        this._calculateOfflineGains();
      }
    });
  }

  _tickCalendar() {
    this.calendar.day++;
    if (this.calendar.day > 30) {
      this.calendar.day = 1;
      this.calendar.month++;
      
      this._collectTaxes(); // monthly tax collection!
      
      if (this.calendar.month > 12) {
        this.calendar.month = 1;
        this.calendar.year++;
      }
    }
    this.notify();
  }

  setTimeScale(newScale) {
    const scale = Number(newScale);
    if (isNaN(scale) || scale < 0 || scale > 3) return;
    if (scale === this.timeScale) return;
    this.timeScale = scale;
    this._setupGameLoops();
    this._emitEvent('timescale-changed', { timeScale: this.timeScale });
    this.notify();
  }
  
  _updateChallengesAndEvents() {
    this.dailyChallenges.checkAndResetDaily();
    this.eventScheduler.checkForNewEvents();
    this.eventScheduler.update();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this);
    }
  }

  _collectTaxes() {
    if (this.grid.getAllCells().length === 0) return;

    const incomeResult = calculateIncome(
      this.grid,
      this.upgrades,
      this.prestige.multiplier,
      this.citizens,
      this.employed,
      this.demand,
      this.eventScheduler,
      this.collectionSystem.getActiveBonuses()
    );

    const buildingEffects = this.getSpecialBuildingsEffects();
    const rawIncome = incomeResult.income * (1 + buildingEffects.incomeBoost);
    
    // Scale by 6 to account for 30 days monthly billing cycle (6x 10s cycles)
    const monthlyRawIncome = rawIncome * 6;
    const monthlyMaintenance = this.getSpecialBuildingsMaintenance() * 6;
    const incomeGained = monthlyRawIncome - monthlyMaintenance;

    this.resources.money += incomeGained;
    this.pollution = Math.max(0, incomeResult.pollution * (1 - buildingEffects.pollutionReduction));
    this.resources.happiness = incomeResult.happiness + this.getSpecialBuildingsHappiness();
    this.stats.totalMoneyEarned += incomeGained;
    this.statistics.trackMoney(incomeGained, 'earned');
    this.statistics.updatePopulationStats(this.citizens, this.statistics.peakPopulation);
    
    this.dailyChallenges.trackEvent('money_earned', incomeGained);
    
    for (const zoneType of ['residential', 'commerce', 'industry']) {
      const zoneIncome = (incomeResult.zoneEarnings?.[zoneType] || 0) * 6;
      if (zoneIncome > 0) {
        this.dailyChallenges.trackEvent('earn_from_zone', { type: zoneType, amount: zoneIncome });
      }
    }

    // Apply daily challenge rewards if a challenge was just completed
    const challengeResult = this.dailyChallenges.getChallengeProgress();
    if (challengeResult?.isCompleted && !this._lastChallengeCompletedId) {
      // First time we detect completion — grant the reward
      this._lastChallengeCompletedId = challengeResult.id;
      const reward = this.dailyChallenges.currentChallenge?.moneyReward || 0;
      if (reward > 0) {
        this.resources.money += reward;
        this.stats.totalMoneyEarned += reward;
        this._emitEvent('challenge-reward', { money: reward, challengeId: challengeResult.id });
      }
    } else if (!challengeResult?.isCompleted) {
      this._lastChallengeCompletedId = null;
    }

    this._recalculateDemand();
    this._updateCitizens();
    this._checkAchievements();
    this.statistics.recordFinancial(this.resources.money);

    this.notify();
  }

  _growPopulation() {
    const populationMultiplier = this.eventScheduler.getActiveEffect('populationMultiplier') || 1.0;

    const immigration = calculateImmigration(
      this.grid,
      this.upgrades,
      this.prestige.multiplier,
      this.citizens,
      this.resources.happiness,
      this.pollution,
      this.employed,
      this.unemployed,
      populationMultiplier
    );

    if (immigration > 0) {
      const totalCapacity = this.grid.getTotalResidentialCapacity();
      this.citizens = Math.min(this.citizens + immigration, totalCapacity);
      this._updateCitizens();
      this.statistics.updatePopulationStats(this.citizens, this.statistics.peakPopulation);
      this._checkAchievements();
      this.notify();
    }
  }

  _updateCitizens() {
    const totalCapacity = this.grid.getTotalResidentialCapacity();
    const totalJobs = this.grid.getTotalJobs();

    this.citizens = Math.min(this.citizens, totalCapacity);

    this.employed = Math.min(Math.floor(this.citizens * 0.8), totalJobs.total);
    this.unemployed = this.citizens - this.employed;
  }

  _recalculateDemand() {
    this.demand = calculateDemand(
      this.grid,
      this.citizens,
      this.employed,
      this.unemployed,
      this.resources.happiness,
      this.pollution,
      this.upgrades
    );
  }

  _applyDecay() {
    if (this.hand.length === 0) return;
    
    if (this.eventScheduler.isEventActive('no_decay')) {
      return;
    }

    const { decayedCards, newHand } = applyDecay(this.hand, this.upgrades);

    if (decayedCards.length > 0) {
      this.hand = newHand;
      decayedCards.forEach(() => this.statistics.trackCardAction('decayed'));
      decayedCards.forEach(() => this.dailyChallenges.trackEvent('card_decayed'));
      this._emitEvent('decay-occurred', { cards: decayedCards });
      this.notify();
    }
  }

  _checkDisaster() {
    const result = checkDisaster(this.grid, this.upgrades, this.stats);

    if (result.disasterOccurred) {
      this.stats.totalDisasters++;
      this.statistics.zonesDestroyed++;
      this._emitEvent('disaster-occurred', { cell: result.destroyedCell });
      this._recalculateDemand();
      this._updateCitizens();
      this.notify();
    }
  }

  _applyCorruption() {
    if (this.grid.getAllCells().length === 0) return;

    const result = applyCorruption(this.grid, this.upgrades, this.stats);

    if (result.corruptedCells.length > 0) {
      this._emitEvent('corruption-occurred', { cells: result.corruptedCells });
      this.notify();
    }
  }

  _updateRates() {
    const incomeResult = calculateIncome(
      this.grid,
      this.upgrades,
      this.prestige.multiplier,
      this.citizens,
      this.employed,
      this.demand,
      this.eventScheduler,
      this.collectionSystem.getActiveBonuses()
    );

    this.rates.moneyPerSec = incomeResult.income / 10;

    let populationMultiplier = this.eventScheduler.getActiveEffect('populationMultiplier') || 1.0;

    const immigration = calculateImmigration(
      this.grid,
      this.upgrades,
      this.prestige.multiplier,
      this.citizens,
      this.resources.happiness,
      this.pollution,
      this.employed,
      this.unemployed,
      populationMultiplier
    );

    this.rates.popPerSec = immigration / 30;
    this.rates.immigrationPerSec = immigration / 30;
  }

  _tickEvolution() {
    const cells = this.grid.getAllCells();
    for (const cell of cells) {
      if (cell.type !== 'empty') {
        this.visualEvolution.updateCellAge(cell.gridX, cell.gridY, cell.type);
        // Write current evolution level back to the cell for renderer access
        cell.evolutionLevel = this.visualEvolution.getCellEvolutionLevel(cell.gridX, cell.gridY, cell.type);
      }
    }
    this.visualEvolution.tick(1);
    this._emitEvent('evolution-tick');
  }

  _emitEvent(eventName, data) {
    window.dispatchEvent(new CustomEvent(eventName, { detail: data }));
  }

  _autoSave() {
    this._saveGame();
  }

  getCitySlots() {
    const slotsData = localStorage.getItem('citybuilder_slots');
    if (!slotsData) return [];
    try {
      return JSON.parse(slotsData);
    } catch (e) {
      console.warn('Failed to parse slots list:', e);
      return [];
    }
  }

  createNewCity(cityName) {
    this.resetGame();
    
    // Generate a unique ID for this slot
    const id = 'city_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    this.cityId = id;
    
    this.specialBuildings.cityName = cityName;
    this.specialBuildings.cityNameSet = true;
    
    this._saveGame();
    this.saveCityToList();
    this.notify();
  }

  saveCityToList() {
    if (!this.cityId) return;
    const slots = this.getCitySlots();
    const existingIndex = slots.findIndex(s => s.id === this.cityId);
    
    const slotInfo = {
      id: this.cityId,
      name: this.specialBuildings?.cityName || 'Nueva Ciudad',
      citizens: this.citizens || 0,
      money: Math.floor((this.resources?.money || 0) * 100) / 100,
      lastSaveTime: Date.now()
    };
    
    if (existingIndex >= 0) {
      slots[existingIndex] = slotInfo;
    } else {
      slots.push(slotInfo);
    }
    
    localStorage.setItem('citybuilder_slots', JSON.stringify(slots));
    localStorage.setItem('citybuilder_active_slot', this.cityId);
  }

  loadCitySlot(cityId) {
    const savedData = localStorage.getItem(`citybuilder_save_slot_${cityId}`);
    if (!savedData) return false;
    
    try {
      const data = JSON.parse(savedData);
      
      this.resources = { ...this.resources, ...data.resources };
      this.citizens = data.citizens || 0;
      this.employed = data.employed || 0;
      this.unemployed = data.unemployed || 0;
      this.pollution = data.pollution || 0;
      this.demand = { ...this.demand, ...data.demand };
      this.hand = data.hand || [];
      this.shop = data.shop || { card: null, price: 0, tier: 'common' };
      this.upgrades = { ...this.upgrades, ...data.upgrades };
      this.prestige = { ...this.prestige, ...data.prestige };
      this.stats = { ...this.stats, ...data.stats };
      this.unlocks = { ...this.unlocks, ...data.unlocks };
      this.rates = { ...this.rates, ...data.rates };
      this.camera = data.camera || { x: 0, y: 0, zoom: 1 };
      this.cityId = cityId;
      this.timeScale = data.timeScale !== undefined ? data.timeScale : 1;
      this.calendar = data.calendar || { day: 1, month: 1, year: 1 };
      this._setupGameLoops();

      if (data.statistics) this.statistics.deserialize(data.statistics);
      if (data.metaProgression) this.metaProgression.deserialize(data.metaProgression);
      if (data.achievements) this.achievements.deserialize(data.achievements);
      if (data.visualEvolution) this.visualEvolution.deserialize(data.visualEvolution);
      if (data.dailyChallenges) this.dailyChallenges.deserialize(data.dailyChallenges);
      if (data.eventScheduler) this.eventScheduler.deserialize(data.eventScheduler);
      if (data.collectionSystem) this.collectionSystem.deserialize(data.collectionSystem);
      if (data.specialBuildings) this.specialBuildings.deserialize(data.specialBuildings);

      this.grid = new Grid();
      if (data.grid) {
        this.grid.deserialize(data.grid);
      }

      this._calculateOfflineGains();
      
      localStorage.setItem('citybuilder_active_slot', cityId);
      this.notify();
      return true;
    } catch (e) {
      console.error('Failed to load city slot:', e);
      return false;
    }
  }

  deleteCitySlot(cityId) {
    localStorage.removeItem(`citybuilder_save_slot_${cityId}`);
    
    const slots = this.getCitySlots().filter(s => s.id !== cityId);
    localStorage.setItem('citybuilder_slots', JSON.stringify(slots));
    
    if (this.cityId === cityId) {
      this.cityId = null;
      localStorage.removeItem('citybuilder_active_slot');
    }
  }

  _saveGame() {
    if (!this.cityId) return; // Don't auto-save if we don't have an active city slot yet
    
    const saveData = {
      version: SAVE_VERSION,
      resources: this.resources,
      citizens: this.citizens,
      employed: this.employed,
      unemployed: this.unemployed,
      pollution: this.pollution,
      demand: this.demand,
      grid: this.grid.serialize(),
      hand: this.hand,
      shop: this.shop,
      upgrades: this.upgrades,
      prestige: this.prestige,
      stats: {
        ...this.stats,
        lastSaveTime: Date.now()
      },
      unlocks: this.unlocks,
      rates: this.rates,
      camera: this.camera,
      saveTime: Date.now(),
      statistics: this.statistics.serialize(),
      metaProgression: this.metaProgression.serialize(),
      achievements: this.achievements.serialize(),
      visualEvolution: this.visualEvolution.serialize(),
      dailyChallenges: this.dailyChallenges.serialize(),
      eventScheduler: this.eventScheduler.serialize(),
      collectionSystem: this.collectionSystem.serialize(),
      specialBuildings: this.specialBuildings.serialize(),
      cityId: this.cityId,
      timeScale: this.timeScale,
      calendar: this.calendar
    };

    try {
      localStorage.setItem(`citybuilder_save_slot_${this.cityId}`, JSON.stringify(saveData));
      
      // Also write to default key for backward compatibility fallback
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      
      this.saveCityToList();
    } catch (e) {
      console.warn('Failed to save game:', e);
    }
  }

  loadGame() {
    // Migration: If no slot list exists, check for old unified save data
    const slots = this.getCitySlots();
    if (slots.length === 0) {
      const savedData = localStorage.getItem(SAVE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          if (parsed && parsed.version === SAVE_VERSION) {
            // Migrate unified save data to a default slot named "Ciudad Originaria"
            this.cityId = 'default';
            localStorage.setItem(`citybuilder_save_slot_default`, savedData);
            
            let name = 'Ciudad Originaria';
            if (parsed.specialBuildings && parsed.specialBuildings.cityName) {
              name = parsed.specialBuildings.cityName;
            }
            
            const slotInfo = {
              id: 'default',
              name: name,
              citizens: parsed.citizens || 0,
              money: Math.floor((parsed.resources?.money || 0) * 100) / 100,
              lastSaveTime: parsed.saveTime || Date.now()
            };
            
            localStorage.setItem('citybuilder_slots', JSON.stringify([slotInfo]));
            localStorage.setItem('citybuilder_active_slot', 'default');
            console.log('[MIGRATION] Legacy save successfully converted to default slot.');
          }
        } catch (e) {
          console.warn('[MIGRATION] Failed to migrate legay save:', e);
        }
      }
    }

    const activeSlot = localStorage.getItem('citybuilder_active_slot');
    if (activeSlot) {
      return this.loadCitySlot(activeSlot);
    }

    return false;
  }

  _calculateOfflineGains() {
    if (!this.cityId) return;
    const savedData = localStorage.getItem(`citybuilder_save_slot_${this.cityId}`);
    if (!savedData) return;

    try {
      const data = JSON.parse(savedData);
      if (!data.saveTime) return;

      const now = Date.now();
      const elapsed = now - data.saveTime;
      const maxOfflineTime = 8 * 60 * 60 * 1000;
      const effectiveTime = Math.min(elapsed, maxOfflineTime);

      if (effectiveTime < 60000) return;

      const months = Math.floor(effectiveTime / 60000);
      const popCycles = Math.floor(effectiveTime / 30000);

      const offlineGrid = new Grid();
      if (data.grid) {
        offlineGrid.deserialize(data.grid);
      }

      const offlineDemand = data.demand || { residential: 0, commerce: 0, industry: 0 };
      const offlineUpgrades = data.upgrades || {};
      const offlinePrestige = data.prestige?.multiplier || 1;

      // Special buildings effects for offline gains
      let buildingMaintenance = 0;
      let buildingIncomeBoost = 0;
      if (data.specialBuildings) {
        try {
          const sbData = JSON.parse(data.specialBuildings);
          const placedList = sbData.placed || [];
          for (const p of placedList) {
            if (p.isDisabled) continue;
            const def = SPECIAL_BUILDINGS[p.id];
            if (def) {
              buildingMaintenance += def.maintenance || 0;
              if (def.effects?.incomeBoost) {
                buildingIncomeBoost += def.effects.incomeBoost;
              }
            }
          }
        } catch (e) {
          console.warn('Failed to parse special buildings in offline gains:', e);
        }
      }

      let offlineIncome = 0;
      for (let i = 0; i < months; i++) {
        const incomeResult = calculateIncome(offlineGrid, offlineUpgrades, offlinePrestige, data.citizens || 0, data.employed || 0, offlineDemand);
        const rawIncome = incomeResult.income * (1 + buildingIncomeBoost);
        const monthlyGains = (rawIncome - buildingMaintenance) * 6; // monthly scaled (6x 10s cycles)
        offlineIncome += monthlyGains;
      }

      const totalCapacity = offlineGrid.getTotalResidentialCapacity();
      let offlineCitizens = data.citizens || 0;

      for (let i = 0; i < Math.min(popCycles, 100); i++) {
        const immigration = calculateImmigration(offlineGrid, offlineUpgrades, offlinePrestige, offlineCitizens, data.resources?.happiness || 0, 0, data.employed || 0, 0);
        offlineCitizens = Math.min(offlineCitizens + immigration, totalCapacity);
      }

      offlineIncome *= 0.5;

      if (offlineIncome > 0 || offlineCitizens > data.citizens) {
        this.resources.money += offlineIncome;
        this.statistics.recordFinancial(this.resources.money);
        this.citizens = offlineCitizens;
        this._updateCitizens();
        this._emitEvent('offline-gains', {
          money: Math.floor(offlineIncome * 100) / 100,
          citizens: offlineCitizens - (data.citizens || 0),
          time: effectiveTime
        });
        this.notify();
      }
    } catch (e) {
      console.error('Failed to calculate offline gains:', e);
    }
  }

  refreshShop() {
    const tier = this._getAvailableTier();
    const demand = this._getDemandBias();
    this.shop.card = generateCard(tier, demand, this.eventScheduler);
    this.shop.tier = this.shop.card.tier;
    this.shop.price = this._calculateShopPrice(this.shop.tier);
  }

  _getAvailableTier() {
    const pop = this.citizens;
    const cardsPlaced = this.stats.totalCardsPlaced;

    if (pop >= 1000) return 'legendary';
    if (pop >= 500) return 'epic';
    if (pop >= 200) return 'rare';
    if (pop >= 50) return 'uncommon';

    return 'common';
  }

  _getDemandBias() {
    this._recalculateDemand();
    return this.demand;
  }

  _calculateShopPrice(tier) {
    const inflationMultiplier = 1 + (this.stats.totalCardsPlaced * 0.03);
    const basePrice = TIER_DEFINITIONS[tier].price;
    let price = Math.floor(basePrice * inflationMultiplier);

    // Apply card discount from active events (e.g. construction_sale)
    const discount = this.eventScheduler.getActiveEffect('cardDiscount');
    if (discount) {
      price = Math.floor(price * (1 - discount));
    }

    return Math.max(1, price);
  }

  buyCard() {
    if (!this.shop.card) return null;
    if (!this.specialBuildings.isTownHallActive()) return null;
    if (this.resources.money < this.shop.price) return null;

    this.resources.money -= this.shop.price;
    this.statistics.trackMoney(this.shop.price, 'spent');
    this.statistics.recordFinancial(this.resources.money);
    this.statistics.trackCardAction('bought', this.shop.tier);
    const card = this.shop.card;
    this.hand.push(card);
    this.refreshShop();
    this._checkUnlocks();
    this._checkAchievements();
    this.notify();
    return card;
  }

  canBuyCard() {
    if (!this.shop.card) return false;
    if (!this.specialBuildings.isTownHallActive()) return false;
    if (this.resources.money < this.shop.price) return false;
    return true;
  }

  /** Returns the current shop card without consuming it (for scratch preview). */
  peekNextCard() {
    return this.shop.card || null;
  }

  /**
   * Step 1 of scratch flow: deduct money and hold the card in _pendingCard
   * without adding it to hand yet.
   */
  buyCardPending() {
    if (!this.shop.card || this.resources.money < this.shop.price) return null;
    this.resources.money -= this.shop.price;
    this.statistics.trackMoney(this.shop.price, 'spent');
    this.statistics.recordFinancial(this.resources.money);
    this.statistics.trackCardAction('bought', this.shop.tier);
    this._pendingCard = this.shop.card;
    this.refreshShop();
    this._checkUnlocks();
    this.notify();
    return this._pendingCard;
  }

  /**
   * Step 2 of scratch flow: move _pendingCard into hand after reveal.
   */
  confirmPendingCard() {
    if (!this._pendingCard) return;
    this.hand.push(this._pendingCard);
    this._pendingCard = null;
    this._checkAchievements();
    this.notify();
  }

  placeCard(card, gridX, gridY) {
    const previousPopulation = this.citizens;
    this.grid.placeCard(card, gridX, gridY);

    // Read back the actually-placed cells from the grid (already rotated correctly by Grid.placeCard)
    const positions = [
      { gridX: gridX,     gridY: gridY },
      { gridX: gridX + 1, gridY: gridY },
      { gridX: gridX,     gridY: gridY + 1 },
      { gridX: gridX + 1, gridY: gridY + 1 }
    ];

    for (const pos of positions) {
      // Reset age if overwriting an existing cell (new structure = fresh evolution)
      this.visualEvolution.resetCellAge(pos.gridX, pos.gridY);
      const cell = this.grid.get(pos.gridX, pos.gridY);
      if (cell && cell.type !== 'empty') {
        this.visualEvolution.updateCellAge(pos.gridX, pos.gridY, cell.type);
        this.dailyChallenges.trackEvent('zone_built', cell.type);
        this.statistics.trackZoneAction(cell.type, 'built');
      }
    }

    this.hand = this.hand.filter(c => c.id !== card.id);
    this.stats.totalCardsPlaced++;
    this.statistics.trackCardAction('placed', card.tier);
    this.statistics.updatePopulationStats(this.citizens, this.statistics.peakPopulation);
    this.statistics.trackFirst100Money();

    this.collectionSystem.trackCard(card);

    this._recalculateDemand();
    this._updateCitizens();
    this._checkUnlocks();
    this._checkAchievements();
    this.dailyChallenges.trackEvent('card_placed');
    this._emitEvent('card-placed', { card, gridX, gridY });
    this.notify();
  }

  rotateCardInHand(cardId) {
    const card = this.hand.find(c => c.id === cardId);
    if (card) {
      card.rotation = (card.rotation + 90) % 360;
      this.statistics.trackCardAction('rotated');
      this.notify();
    }
  }

  getSpecialBuildingsUnlocked() {
    return this.specialBuildings.getUnlocked(this.citizens);
  }

  canBuySpecialBuilding(buildingId) {
    const building = SPECIAL_BUILDINGS[buildingId];
    if (!building) return false;
    if (building.unlockPopulation > this.citizens) return false;
    if (this.specialBuildings.isPlaced(buildingId)) return false;
    if (this.specialBuildings.isPurchased(buildingId)) return false;
    if (this.resources.money < building.cost) return false;
    if (!this.specialBuildings.isTownHallActive()) return false;
    return true;
  }

  buySpecialBuilding(buildingId) {
    const building = SPECIAL_BUILDINGS[buildingId];
    if (!building) return false;
    if (!this.canBuySpecialBuilding(buildingId)) return false;

    this.resources.money -= building.cost;
    this.statistics.trackMoney(building.cost, 'spent');
    this.statistics.recordFinancial(this.resources.money);
    this.specialBuildings.addPurchased(buildingId);
    this._emitEvent('special-building-purchased', { buildingId });
    this.notify();
    return true;
  }

  placeSpecialBuilding(buildingId, gridX, gridY, rotation = 0) {
    if (this.specialBuildings.isPlaced(buildingId)) return false;

    this.specialBuildings.removePurchased(buildingId);
    this.specialBuildings.placed.push({
      id: buildingId,
      gridX,
      gridY,
      rotation,
      isDisabled: false
    });

    if (buildingId === 'town_hall') {
      this.resources.happiness += 1;
      this._emitEvent('town-hall-placed', { gridX, gridY });
    }

    const building = SPECIAL_BUILDINGS[buildingId];
    const rotatedMatrix = rotateMatrix(building.matrix, rotation);
    this.grid.placeSpecialBuilding(buildingId, gridX, gridY, rotatedMatrix);
    this._emitEvent('special-building-placed', { buildingId, gridX, gridY });
    this.notify();
    return true;
  }

  repairSpecialBuilding(buildingId) {
    const building = SPECIAL_BUILDINGS[buildingId];
    const placed = this.specialBuildings.placed.find(p => p.id === buildingId);
    if (!placed || !placed.isDisabled) return false;

    const repairCost = Math.floor((building?.cost || 0) * 0.5);
    if (this.resources.money < repairCost) return false;

    this.resources.money -= repairCost;
    this.statistics.recordFinancial(this.resources.money);
    this.specialBuildings.repair(buildingId);
    this._emitEvent('special-building-repaired', { buildingId });
    this.notify();
    return true;
  }

  getSpecialBuildingsHappiness() {
    return this.specialBuildings.getTotalHappiness();
  }

  getSpecialBuildingsMaintenance() {
    return this.specialBuildings.getTotalMaintenance();
  }

  getSpecialBuildingsPrestigeBonus() {
    return this.specialBuildings.getTotalPrestigeBonus();
  }

  /** Aggregate all effect values from placed special buildings */
  getSpecialBuildingsEffects() {
    const effects = { incomeBoost: 0, employment: 0, pollutionReduction: 0 };
    for (const placed of this.specialBuildings.placed) {
      if (placed.isDisabled) continue;
      const def = SPECIAL_BUILDINGS[placed.id];
      if (!def?.effects) continue;
      if (def.effects.incomeBoost)        effects.incomeBoost        += def.effects.incomeBoost;
      if (def.effects.employment)         effects.employment         += def.effects.employment;
      if (def.effects.pollutionReduction) effects.pollutionReduction += def.effects.pollutionReduction;
    }
    return effects;
  }

  getSpecialBuildingsPurchased() {
    return this.specialBuildings.purchasedIds;
  }

  getSpecialBuildingsPlaced() {
    return this.specialBuildings.placed;
  }

  _checkUnlocks() {
    if (this.citizens >= 50 && !this.unlocks.uncommon) {
      this.unlocks.uncommon = true;
    }
    if (this.citizens >= 200 && !this.unlocks.rare) {
      this.unlocks.rare = true;
    }
    if (this.citizens >= 500 && !this.unlocks.epic) {
      this.unlocks.epic = true;
    }
    if (this.citizens >= 1000 && !this.unlocks.legendary) {
      this.unlocks.legendary = true;
    }
    if (this.stats.totalCardsPlaced >= 50 && !this.unlocks.adjacencyBonus) {
      this.unlocks.adjacencyBonus = true;
    }
  }

  _checkAchievements() {
    const newAchievements = this.achievements.checkAchievements(this.statistics);
    for (const achievement of newAchievements) {
      if (achievement.reward?.xp) {
        this.metaProgression.addXP(achievement.reward.xp);
      }
    }
  }

  buyUpgrade(upgradeId) {
    const currentLevel = this.upgrades[upgradeId] || 0;
    const cost = getUpgradeCost(upgradeId, currentLevel);

    if (canBuyUpgrade(upgradeId, currentLevel, this.resources.money)) {
      this.resources.money -= cost;
      this.statistics.trackMoney(cost, 'spent');
      this.statistics.recordFinancial(this.resources.money);
      this.statistics.trackUpgradeBought();
      this.upgrades[upgradeId] = currentLevel + 1;
      this.dailyChallenges.trackEvent('upgrade_bought');
      this._emitEvent('upgrade-bought', { upgradeId, level: this.upgrades[upgradeId] });
      this._checkAchievements();
      this.notify();
      return true;
    }
    return false;
  }

  executePrestige() {
    const newMult = calculatePrestigeMultiplier(this.stats, this.prestige);

    this.statistics.trackPrestige(newMult);
    this.statistics.trackFirst100Money();

    const prestigeBonusFromBuildings = this.getSpecialBuildingsPrestigeBonus();

    this.resources = { money: 250, population: 0, commerce: 0, industry: 0, happiness: 0 };
    this.statistics.recordFinancial(this.resources.money);
    this.citizens = 0;
    this.employed = 0;
    this.unemployed = 0;
    this.pollution = 0;
    this.demand = { residential: 0, commerce: 0, industry: 0 };
    this.grid = new Grid();
    this.hand = [];
    this.upgrades = {
      warehouse: 0,
      disasterInsurance: 0,
      antiCorruption: 0,
      warehouseExpand: 0,
      repairDept: 0,
      taxRate: 0,
      popGrowth: 0,
      cardRarity: 0,
      adjacencyBonus: 0
    };
    this.unlocks = { uncommon: false, rare: false, epic: false, legendary: false, adjacencyBonus: false };
    this.rates = { moneyPerSec: 0, popPerSec: 0, immigrationPerSec: 0 };

    this.prestige.count++;
    this.prestige.multiplier = newMult;
    this.prestige.savedPrestigeBonus = (this.prestige.savedPrestigeBonus || 0) + prestigeBonusFromBuildings;

    this.stats.totalCardsPlaced = 0;
    this.stats.totalDisasters = 0;
    this.stats.totalCorruptions = 0;

    this.visualEvolution.clear();
    this.specialBuildings.clear();
    this.specialBuildings.addPurchased('town_hall');
    
    this.timeScale = 1;
    this.calendar = { day: 1, month: 1, year: 1 };
    this._setupGameLoops();

    this._checkAchievements();
    this.refreshShop();
    this._saveGame();
    this.notify();
  }

  resetGame() {
    localStorage.removeItem(SAVE_KEY);

    this.resources = { money: 500, population: 0, commerce: 0, industry: 0, happiness: 0 };
    this.citizens = 0;
    this.employed = 0;
    this.unemployed = 0;
    this.pollution = 0;
    this.demand = { residential: 0, commerce: 0, industry: 0 };
    this.grid = new Grid();
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.hand = [];
    this.prestige = { count: 0, multiplier: 1.0, uniqueUnlocks: [] };
    this.stats = {
      totalMoneyEarned: 0,
      totalCardsPlaced: 0,
      totalDisasters: 0,
      totalCorruptions: 0,
      startTime: Date.now(),
      lastSaveTime: Date.now()
    };
    this.unlocks = { uncommon: false, rare: false, epic: false, legendary: false, adjacencyBonus: false };
    this.rates = { moneyPerSec: 0, popPerSec: 0, immigrationPerSec: 0 };

    this.upgrades = {
      warehouse: 0,
      disasterInsurance: 0,
      antiCorruption: 0,
      warehouseExpand: 0,
      repairDept: 0,
      taxRate: 0,
      popGrowth: 0,
      cardRarity: 0,
      adjacencyBonus: 0
    };

    this.statistics = new Statistics();
    this.achievements = new Achievements();
    this.metaProgression = new MetaProgression();
    this.visualEvolution = new VisualEvolution();
    this.dailyChallenges = new DailyChallenges();
    this.eventScheduler = new EventScheduler();
    this.collectionSystem = new CollectionSystem();
    this.specialBuildings = new SpecialBuildingsManager();
    this.specialBuildings.addPurchased('town_hall');
    this._lastChallengeCompletedId = null;

    this.dailyChallenges.checkAndResetDaily();
    this.eventScheduler.checkForNewEvents();

    this.timeScale = 1;
    this.calendar = { day: 1, month: 1, year: 1 };
    this._setupGameLoops();

    this.refreshShop();
    this.notify();
  }

  exportSave() {
    const saveData = {
      version: SAVE_VERSION,
      resources: this.resources,
      citizens: this.citizens,
      employed: this.employed,
      unemployed: this.unemployed,
      pollution: this.pollution,
      demand: this.demand,
      grid: this.grid.serialize(),
      hand: this.hand,
      shop: this.shop,
      upgrades: this.upgrades,
      prestige: this.prestige,
      stats: this.stats,
      unlocks: this.unlocks,
      rates: this.rates,
      camera: this.camera,
      exportTime: Date.now(),
      statistics: this.statistics.serialize(),
      metaProgression: this.metaProgression.serialize(),
      achievements: this.achievements.serialize(),
      dailyChallenges: this.dailyChallenges.serialize(),
      eventScheduler: this.eventScheduler.serialize(),
      collectionSystem: this.collectionSystem.serialize(),
      specialBuildings: this.specialBuildings.serialize(),
      visualEvolution: this.visualEvolution.serialize(),
      timeScale: this.timeScale,
      calendar: this.calendar
    };

    const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `citybuilder_save_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  importSave(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (data.version !== SAVE_VERSION) {
            reject(new Error('Incompatible save version'));
            return;
          }

          this.resources = { ...this.resources, ...data.resources };
          this.citizens = data.citizens || 0;
          this.employed = data.employed || 0;
          this.unemployed = data.unemployed || 0;
          this.pollution = data.pollution || 0;
          this.demand = { ...this.demand, ...data.demand };
          this.hand = data.hand || [];
          this.shop = data.shop || { card: null, price: 0, tier: 'common' };
          this.upgrades = { ...this.upgrades, ...data.upgrades };
          this.prestige = { ...this.prestige, ...data.prestige };
          this.stats = { ...this.stats, ...data.stats };
          this.unlocks = { ...this.unlocks, ...data.unlocks };
          this.rates = { ...this.rates, ...data.rates };
          this.camera = data.camera || { x: 0, y: 0, zoom: 1 };
          this.timeScale = data.timeScale !== undefined ? data.timeScale : 1;
          this.calendar = data.calendar || { day: 1, month: 1, year: 1 };
          this._setupGameLoops();

          this.grid = new Grid();
          if (data.grid) {
            this.grid.deserialize(data.grid);
          }

          this._saveGame();
          this.notify();
          resolve(true);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  getSerializableState() {
    return {
      resources: this.resources,
      citizens: this.citizens,
      employed: this.employed,
      unemployed: this.unemployed,
      pollution: this.pollution,
      demand: this.demand,
      hand: this.hand,
      shop: this.shop,
      upgrades: this.upgrades,
      prestige: this.prestige,
      stats: this.stats,
      unlocks: this.unlocks,
      rates: this.rates
    };
  }

  destroy() {
    for (const interval of this.intervals) {
      clearInterval(interval);
    }
    this.intervals = [];
    this.listeners.clear();
  }
}

export const gameState = new GameState();