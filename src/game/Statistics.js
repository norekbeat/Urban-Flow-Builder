export class Statistics {
  constructor() {
    this.totalPlayTime = 0;
    this.sessionsCount = 0;
    this.lastSessionTime = 0;
    this.longestSession = 0;
    this.currentStreak = 0;
    this.longestStreak = 0;

    this.totalMoneyEarned = 0;
    this.totalMoneySpent = 0;
    this.mostMoneyHeld = 0;
    this.moneyPerSecond = 0;

    this.peakPopulation = 0;
    this.totalCitizensEver = 0;
    this.totalCitizensLost = 0;

    this.cardsBought = 0;
    this.cardsPlaced = 0;
    this.cardsDecayed = 0;
    this.cardsRotated = 0;

    this.zonesBuilt = { residential: 0, park: 0, commerce: 0, industry: 0 };
    this.zonesDestroyed = 0;
    this.zonesCorrupted = 0;
    this.zonesRepaired = 0;

    this.upgradesBought = 0;
    this.upgradeLevelsTotal = 0;

    this.prestigeCount = 0;
    this.totalPrestigeMultiplier = 0;

    this.achievementsUnlocked = [];
    this.achievementProgress = {};

    this.challengesCompleted = 0;
    this.dailyChallengesCompleted = 0;

    this.cardVariantsCollected = {};
    this.setsCompleted = [];

    this.firstCardPlacedTime = 0;
    this.first100MoneyTime = 0;
    this.firstPrestigeTime = 0;

    this.dailyMoneyEarned = 0;
    this.dailyCardsPlaced = 0;
    this.dailyLoginStreak = 0;
    this.financialHistory = [];
  }

  trackMoney(amount, type) {
    if (type === 'earned') {
      this.totalMoneyEarned += amount;
      this.dailyMoneyEarned += amount;
      if (amount > this.mostMoneyHeld) {
        this.mostMoneyHeld = amount;
      }
    } else if (type === 'spent') {
      this.totalMoneySpent += amount;
    }
  }

  recordFinancial(balance) {
    if (!this.financialHistory) {
      this.financialHistory = [];
    }
    this.financialHistory.push({
      balance: balance,
      timestamp: Date.now()
    });
    if (this.financialHistory.length > 50) {
      this.financialHistory.shift();
    }
  }

  trackCardAction(action, tier) {
    switch (action) {
      case 'bought':
        this.cardsBought++;
        break;
      case 'placed':
        this.cardsPlaced++;
        if (this.firstCardPlacedTime === 0) {
          this.firstCardPlacedTime = Date.now();
        }
        break;
      case 'decayed':
        this.cardsDecayed++;
        break;
      case 'rotated':
        this.cardsRotated++;
        break;
    }
    if (tier && action === 'placed') {
      // Zone tracking is now done accurately via gameState.placeCard → statistics.trackZoneAction
      // trackZoneByTier was removed because it mapped tiers to zones arbitrarily (wrong)
    }
  }

  trackZoneByTier(tier) {
    const tierToZone = {
      common: 'residential',
      uncommon: 'park',
      rare: 'commerce',
      epic: 'industry',
      legendary: 'residential'
    };
    const zone = tierToZone[tier] || 'residential';
    this.zonesBuilt[zone]++;
  }

  trackZoneAction(type, action) {
    if (!this.zonesBuilt[type]) {
      this.zonesBuilt[type] = 0;
    }
    switch (action) {
      case 'built':
        this.zonesBuilt[type]++;
        break;
      case 'destroyed':
        this.zonesDestroyed++;
        break;
      case 'corrupted':
        this.zonesCorrupted++;
        break;
      case 'repaired':
        this.zonesRepaired++;
        break;
    }
  }

  trackSession(start, end) {
    const duration = end - start;
    this.totalPlayTime += duration;
    this.lastSessionTime = duration;
    this.sessionsCount++;
    if (duration > this.longestSession) {
      this.longestSession = duration;
    }
  }

  trackAchievementProgress(achievementId, progress) {
    this.achievementProgress[achievementId] = progress;
  }

  unlockAchievement(achievementId) {
    if (!this.achievementsUnlocked.includes(achievementId)) {
      this.achievementsUnlocked.push(achievementId);
    }
  }

  trackDailyChallenge(type) {
    if (type === 'daily') {
      this.dailyChallengesCompleted++;
    } else {
      this.challengesCompleted++;
    }
  }

  trackCollection(variant, tier) {
    const key = `${variant}_${tier}`;
    this.cardVariantsCollected[key] = (this.cardVariantsCollected[key] || 0) + 1;
  }

  updatePopulationStats(current, peak) {
    if (current > this.peakPopulation) {
      this.peakPopulation = current;
    }
    this.totalCitizensEver += current;
  }

  trackUpgradeBought() {
    this.upgradesBought++;
  }

  trackPrestige(multiplier) {
    this.prestigeCount++;
    this.totalPrestigeMultiplier += multiplier;
    if (this.firstPrestigeTime === 0) {
      this.firstPrestigeTime = Date.now();
    }
  }

  trackFirst100Money() {
    if (this.first100MoneyTime === 0 && this.mostMoneyHeld >= 100) {
      this.first100MoneyTime = Date.now();
    }
  }

  serialize() {
    return {
      totalPlayTime: this.totalPlayTime,
      sessionsCount: this.sessionsCount,
      longestSession: this.longestSession,
      currentStreak: this.currentStreak,
      longestStreak: this.longestStreak,
      totalMoneyEarned: this.totalMoneyEarned,
      totalMoneySpent: this.totalMoneySpent,
      mostMoneyHeld: this.mostMoneyHeld,
      peakPopulation: this.peakPopulation,
      totalCitizensEver: this.totalCitizensEver,
      totalCitizensLost: this.totalCitizensLost,
      cardsBought: this.cardsBought,
      cardsPlaced: this.cardsPlaced,
      cardsDecayed: this.cardsDecayed,
      cardsRotated: this.cardsRotated,
      zonesBuilt: this.zonesBuilt,
      zonesDestroyed: this.zonesDestroyed,
      zonesCorrupted: this.zonesCorrupted,
      zonesRepaired: this.zonesRepaired,
      upgradesBought: this.upgradesBought,
      upgradeLevelsTotal: this.upgradeLevelsTotal,
      prestigeCount: this.prestigeCount,
      totalPrestigeMultiplier: this.totalPrestigeMultiplier,
      achievementsUnlocked: this.achievementsUnlocked,
      achievementProgress: this.achievementProgress,
      challengesCompleted: this.challengesCompleted,
      dailyChallengesCompleted: this.dailyChallengesCompleted,
      cardVariantsCollected: this.cardVariantsCollected,
      setsCompleted: this.setsCompleted,
      firstCardPlacedTime: this.firstCardPlacedTime,
      first100MoneyTime: this.first100MoneyTime,
      firstPrestigeTime: this.firstPrestigeTime,
      dailyMoneyEarned: this.dailyMoneyEarned,
      dailyCardsPlaced: this.dailyCardsPlaced,
      dailyLoginStreak: this.dailyLoginStreak,
      financialHistory: this.financialHistory || []
    };
  }

  deserialize(data) {
    Object.assign(this, data);
    this.financialHistory = data.financialHistory || [];
  }

  merge(otherStats) {
    for (const key in otherStats) {
      if (typeof otherStats[key] === 'object' && otherStats[key] !== null && !Array.isArray(otherStats[key])) {
        if (!this[key]) this[key] = {};
        Object.assign(this[key], otherStats[key]);
      } else if (Array.isArray(otherStats[key])) {
        if (!this[key]) this[key] = [];
        otherStats[key].forEach(item => {
          if (!this[key].includes(item)) this[key].push(item);
        });
      } else if (typeof otherStats[key] === 'number') {
        this[key] = Math.max(this[key] || 0, otherStats[key]);
      }
    }
  }
}

export const statistics = new Statistics();