export class MetaProgression {
  constructor() {
    this.accountXP = 0;
    this.accountLevel = 1;
    this.totalXPEarned = 0;
    this.xpToNextLevel = 100;

    this.unlocksByLevel = {
      1: ['basic_tutorial'],
      5: ['advanced_tips'],
      10: ['first_skin'],
      15: ['avatar_slot_1'],
      20: ['title_slot_1'],
      25: ['second_skin'],
      30: ['particle_effects'],
      40: ['music_controls'],
      50: ['third_skin'],
      60: ['animated_avatars'],
      70: ['custom_backgrounds'],
      80: ['legendary_skins'],
      90: ['exclusive_titles'],
      100: ['master_builder']
    };

    this.listeners = new Set();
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

  addXP(amount) {
    const adjustedAmount = amount * (1 + this.getPassiveBonus('xpGain'));
    this.accountXP += adjustedAmount;
    this.totalXPEarned += adjustedAmount;

    const previousLevel = this.accountLevel;

    while (this.accountXP >= this.xpToNextLevel) {
      this.accountXP -= this.xpToNextLevel;
      this.accountLevel++;
      this.xpToNextLevel = this.calculateNextLevelXP();
    }

    if (this.accountLevel > previousLevel) {
      this._onLevelUp(previousLevel, this.accountLevel);
    }

    this.notify();
  }

  calculateNextLevelXP() {
    return Math.floor(100 * Math.pow(1.15, this.accountLevel - 1));
  }

  _onLevelUp(fromLevel, toLevel) {
    window.dispatchEvent(new CustomEvent('level-up', {
      detail: {
        from: fromLevel,
        to: toLevel,
        unlocks: this.getUnlocksAtLevel(toLevel)
      }
    }));
  }

  getLevelProgress() {
    return {
      level: this.accountLevel,
      currentXP: Math.floor(this.accountXP),
      xpNeeded: this.xpToNextLevel,
      progressPercent: (this.accountXP / this.xpToNextLevel) * 100,
      totalXP: Math.floor(this.totalXPEarned)
    };
  }

  getUnlocksAtLevel(level) {
    const unlocks = [];
    for (const [lvl, unlockList] of Object.entries(this.unlocksByLevel)) {
      if (parseInt(lvl) <= level) {
        unlocks.push(...unlockList);
      }
    }
    return unlocks;
  }

  getNewUnlocksAtLevel(level) {
    const allUnlocks = this.getUnlocksAtLevel(level);
    const previousUnlocks = this.getUnlocksAtLevel(level - 1);
    return allUnlocks.filter(u => !previousUnlocks.includes(u));
  }

  getPassiveBonus(type) {
    const bonuses = {
      income: 0.001 * this.accountLevel,
      population: 0.002 * this.accountLevel,
      xpGain: 0.001 * this.accountLevel,
      cardRarity: 0.0005 * this.accountLevel
    };
    return bonuses[type] || 0;
  }

  hasUnlock(unlockId) {
    return this.getUnlocksAtLevel(this.accountLevel).includes(unlockId);
  }

  serialize() {
    return {
      accountXP: this.accountXP,
      accountLevel: this.accountLevel,
      totalXPEarned: this.totalXPEarned,
      xpToNextLevel: this.xpToNextLevel
    };
  }

  deserialize(data) {
    if (data) {
      this.accountXP = data.accountXP || 0;
      this.accountLevel = data.accountLevel || 1;
      this.totalXPEarned = data.totalXPEarned || 0;
      this.xpToNextLevel = data.xpToNextLevel || 100;
    }
  }

  reset() {
    this.accountXP = 0;
    this.accountLevel = 1;
    this.totalXPEarned = 0;
    this.xpToNextLevel = 100;
  }
}

export const metaProgression = new MetaProgression();