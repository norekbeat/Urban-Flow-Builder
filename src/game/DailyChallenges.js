export const CHALLENGE_TYPES = {
  place_cards: {
    name: "Constructor",
    description: "Coloca {count} cartas",
    icon: "chal_cards",
    verify: (stats, params) => stats.dailyCardsPlaced >= params.count
  },
  
  earn_money: {
    name: "Magnate",
    description: "Gana ${count}",
    icon: "chal_money",
    verify: (stats, params) => stats.dailyMoneyEarned >= params.count
  },
  
  reach_population: {
    name: "Urbanista",
    description: "Alcanza {count} ciudadanos",
    icon: "chal_population",
    verify: (stats, params) => stats.peakPopulation >= params.count
  },
  
  place_zone: {
    name: "Zonificador",
    description: "Coloca {count} zonas {type}",
    icon: "chal_zones",
    verify: (stats, params) => stats.zonesBuilt[params.type] >= params.count
  },
  
  buy_upgrades: {
    name: "Inversor",
    description: "Compra {count} mejoras",
    icon: "chal_investor",
    verify: (stats, params) => stats.dailyUpgradesBought >= params.count
  },
  
  collect_variants: {
    name: "Coleccionista",
    description: "Encuentra {count} variantes de carta",
    icon: "chal_collector",
    verify: (stats, params) => stats.dailyVariantsCollected >= params.count
  },
  
  play_time: {
    name: "Dedicado",
    description: "Juega por {count} minutos",
    icon: "chal_dedicated",
    verify: (stats, params) => stats.dailyPlayTime >= params.count * 60
  },
  
  no_decay: {
    name: "Cuidadoso",
    description: "No pierdas cartas por decadencia",
    icon: "chal_careful",
    verify: (stats, params) => stats.dailyCardsDecayed === 0
  },
  
  earn_from_zone: {
    name: "Especialista",
    description: "Gana ${count} de zonas {type}",
    icon: "chal_specialist",
    verify: (stats, params) => stats.dailyEarningsFromZone[params.type] >= params.count
  }
};

export const CHALLENGE_TIERS = {
  easy: { xpReward: 150, moneyReward: 50, completionBonus: 1.0 },
  medium: { xpReward: 300, moneyReward: 100, completionBonus: 1.5 },
  hard: { xpReward: 500, moneyReward: 200, completionBonus: 2.0 },
  epic: { xpReward: 1000, moneyReward: 500, completionBonus: 3.0 }
};

export class DailyChallenges {
  constructor() {
    this.currentChallenge = null;
    this.challengeProgress = 0;
    this.challengeStartTime = 0;
    this.challengeDuration = 24 * 60 * 60 * 1000;
    
    this.completedToday = [];
    this.lastResetDate = this._getDateString();
    
    this.streakCount = 0;
    this.longestStreak = 0;
    
    this._dailyStats = this._createEmptyDailyStats();
  }
  
  _createEmptyDailyStats() {
    return {
      dailyCardsPlaced: 0,
      dailyMoneyEarned: 0,
      dailyUpgradesBought: 0,
      dailyCardsDecayed: 0,
      dailyVariantsCollected: 0,
      dailyPlayTime: 0,
      peakPopulation: 0,
      zonesBuilt: { residential: 0, park: 0, commerce: 0, industry: 0 },
      dailyEarningsFromZone: { residential: 0, park: 0, commerce: 0, industry: 0 }
    };
  }
  
  _getDateString() {
    return new Date().toISOString().split('T')[0];
  }
  
  checkAndResetDaily() {
    const today = this._getDateString();
    if (today !== this.lastResetDate) {
      if (this.completedToday.length > 0 && this.completedToday.includes(this.currentChallenge?.id)) {
        this.streakCount++;
        if (this.streakCount > this.longestStreak) {
          this.longestStreak = this.streakCount;
        }
      } else {
        this.streakCount = 0;
      }
      
      this.completedToday = [];
      this.currentChallenge = this._generateDailyChallenge();
      this._dailyStats = this._createEmptyDailyStats();
      this.lastResetDate = today;
    }
  }
  
  _generateDailyChallenge() {
    const typeKeys = Object.keys(CHALLENGE_TYPES);
    const randomType = typeKeys[Math.floor(Math.random() * typeKeys.length)];
    const challengeType = CHALLENGE_TYPES[randomType];
    
    const dayOfWeek = new Date().getDay();
    let tier;
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      tier = Math.random() < 0.5 ? 'hard' : 'medium';
    } else {
      tier = Math.random() < 0.3 ? 'easy' : 'medium';
    }
    
    const tierDef = CHALLENGE_TIERS[tier];
    const params = this._generateParams(randomType, tier);
    
    return {
      id: 'daily_' + Date.now(),
      type: randomType,
      params,
      tier,
      ...tierDef,
      startTime: Date.now(),
      endTime: Date.now() + this.challengeDuration
    };
  }
  
  _generateParams(type, tier) {
    const multipliers = { easy: 0.7, medium: 1.0, hard: 1.5, epic: 2.0 };
    const m = multipliers[tier];
    
    const zoneTypes = ['residential', 'park', 'commerce', 'industry'];
    const randomZone = zoneTypes[Math.floor(Math.random() * zoneTypes.length)];
    
    switch(type) {
      case 'place_cards':
        return { count: Math.floor(10 * m) };
      case 'earn_money':
        return { count: Math.floor(500 * m) };
      case 'reach_population':
        return { count: Math.floor(50 * m) };
      case 'place_zone':
        return { count: Math.floor(8 * m), type: randomZone };
      case 'buy_upgrades':
        return { count: Math.floor(3 * m) };
      case 'collect_variants':
        return { count: Math.floor(5 * m) };
      case 'play_time':
        return { count: Math.floor(15 * m) };
      case 'no_decay':
        return {};
      case 'earn_from_zone':
        return { count: Math.floor(300 * m), type: randomZone };
      default:
        return {};
    }
  }
  
  trackEvent(eventType, value) {
    switch(eventType) {
      case 'card_placed':
        this._dailyStats.dailyCardsPlaced++;
        break;
      case 'money_earned':
        this._dailyStats.dailyMoneyEarned += value;
        break;
      case 'upgrade_bought':
        this._dailyStats.dailyUpgradesBought++;
        break;
      case 'card_decayed':
        this._dailyStats.dailyCardsDecayed++;
        break;
      case 'variant_collected':
        this._dailyStats.dailyVariantsCollected++;
        break;
      case 'play_time':
        this._dailyStats.dailyPlayTime += value;
        break;
      case 'population_changed':
        if (value > this._dailyStats.peakPopulation) {
          this._dailyStats.peakPopulation = value;
        }
        break;
      case 'zone_built':
        if (value && this._dailyStats.zonesBuilt[value] !== undefined) {
          this._dailyStats.zonesBuilt[value]++;
        }
        break;
      case 'earn_from_zone':
        if (value.type && this._dailyStats.dailyEarningsFromZone[value.type] !== undefined) {
          this._dailyStats.dailyEarningsFromZone[value.type] += value.amount;
        }
        break;
    }
    
    return this._checkChallengeCompletion();
  }
  
  _checkChallengeCompletion() {
    if (!this.currentChallenge) return null;
    if (this.completedToday.includes(this.currentChallenge.id)) return null;
    
    const challengeType = CHALLENGE_TYPES[this.currentChallenge.type];
    if (challengeType.verify(this._dailyStats, this.currentChallenge.params)) {
      this.completedToday.push(this.currentChallenge.id);
      return {
        completed: true,
        challenge: this.currentChallenge,
        reward: {
          xp: this.currentChallenge.xpReward,
          money: this.currentChallenge.moneyReward,
          bonus: this.currentChallenge.completionBonus * (1 + this.streakCount * 0.1)
        }
      };
    }
    
    return null;
  }
  
  getChallengeProgress() {
    if (!this.currentChallenge) return null;
    
    const challengeType = CHALLENGE_TYPES[this.currentChallenge.type];
    const current = this._getProgressValue();
    const target = this._getTargetValue();
    
    return {
      id: this.currentChallenge.id,
      name: challengeType.name,
      description: this._formatDescription(),
      icon: challengeType.icon,
      tier: this.currentChallenge.tier,
      progress: current,
      target: target,
      progressPercent: Math.min(100, (current / target) * 100),
      timeRemaining: this.currentChallenge.endTime - Date.now(),
      isCompleted: this.completedToday.includes(this.currentChallenge.id),
      streakCount: this.streakCount,
      longestStreak: this.longestStreak,
      xpReward: this.currentChallenge.xpReward,
      moneyReward: this.currentChallenge.moneyReward
    };
  }
  
  _getProgressValue() {
    const type = this.currentChallenge.type;
    const params = this.currentChallenge.params;
    
    switch(type) {
      case 'place_cards': return this._dailyStats.dailyCardsPlaced;
      case 'earn_money': return Math.floor(this._dailyStats.dailyMoneyEarned);
      case 'reach_population': return this._dailyStats.peakPopulation;
      case 'place_zone': return this._dailyStats.zonesBuilt[params.type] || 0;
      case 'buy_upgrades': return this._dailyStats.dailyUpgradesBought;
      case 'collect_variants': return this._dailyStats.dailyVariantsCollected;
      case 'play_time': return Math.floor(this._dailyStats.dailyPlayTime / 60);
      case 'no_decay': return this._dailyStats.dailyCardsDecayed === 0 ? 1 : 0;
      case 'earn_from_zone': return Math.floor(this._dailyStats.dailyEarningsFromZone[params.type] || 0);
      default: return 0;
    }
  }
  
  _getTargetValue() {
    const params = this.currentChallenge.params;
    return params.count || 1;
  }
  
  _formatDescription() {
    const type = CHALLENGE_TYPES[this.currentChallenge.type];
    let desc = type.description;
    const params = this.currentChallenge.params;
    
    for (const [key, value] of Object.entries(params)) {
      desc = desc.replace('{' + key + '}', value);
    }
    return desc;
  }
  
  serialize() {
    return {
      currentChallenge: this.currentChallenge,
      completedToday: this.completedToday,
      streakCount: this.streakCount,
      longestStreak: this.longestStreak,
      lastResetDate: this.lastResetDate,
      dailyStats: this._dailyStats
    };
  }
  
  deserialize(data) {
    this.currentChallenge = data.currentChallenge;
    this.completedToday = data.completedToday || [];
    this.streakCount = data.streakCount || 0;
    this.longestStreak = data.longestStreak || 0;
    this.lastResetDate = data.lastResetDate || this._getDateString();
    this._dailyStats = data.dailyStats || this._createEmptyDailyStats();
  }
}