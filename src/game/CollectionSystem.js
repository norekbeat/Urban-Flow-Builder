export const CARD_SETS = {
  starter: {
    name: "Pack de Inicio",
    description: "3+ cards",
    icon: "box",
    bonuses: [
      { requirement: 3, bonus: { type: 'income', value: 0.05 } },
      { requirement: 10, bonus: { type: 'income', value: 0.10 } },
    ],
    tiers: ['common', 'uncommon']
  },

  residential_growth: {
    name: "Crecimiento Residencial",
    description: "Residential cards",
    icon: "house",
    bonuses: [
      { requirement: 5, bonus: { type: 'income', value: 0.08 } },
      { requirement: 15, bonus: { type: 'population_growth', value: 0.10 } },
      { requirement: 30, bonus: { type: 'income', value: 0.15, zoneType: 'residential' } },
    ],
    tiers: ['common', 'uncommon', 'rare']
  },

  green_city: {
    name: "Ciudad Verde",
    description: "Parks",
    icon: "park",
    bonuses: [
      { requirement: 5, bonus: { type: 'happiness', value: 0.10 } },
      { requirement: 15, bonus: { type: 'population_growth', value: 0.15 } },
      { requirement: 30, bonus: { type: 'income', value: 0.10, zoneType: 'residential' } },
    ],
    tiers: ['common', 'uncommon', 'rare', 'epic']
  },

  commercial_empire: {
    name: "Imperio Comercial",
    description: "Commerce cards",
    icon: "commerce",
    bonuses: [
      { requirement: 5, bonus: { type: 'income', value: 0.08 } },
      { requirement: 15, bonus: { type: 'jobs', value: 0.10 } },
      { requirement: 30, bonus: { type: 'income', value: 0.15, zoneType: 'commerce' } },
    ],
    tiers: ['common', 'uncommon', 'rare', 'epic']
  },

  industrial_might: {
    name: "Poder Industrial",
    description: "Industry cards",
    icon: "industry",
    bonuses: [
      { requirement: 5, bonus: { type: 'income', value: 0.08 } },
      { requirement: 15, bonus: { type: 'income', value: 0.10, zoneType: 'industry' } },
      { requirement: 30, bonus: { type: 'pollution_reduction', value: 0.20 } },
    ],
    tiers: ['common', 'uncommon', 'rare', 'epic']
  },

  balance_master: {
    name: "Maestro del Equilibrio",
    description: "All zone types",
    icon: "balance",
    bonuses: [
      { requirement: 10, bonus: { type: 'income', value: 0.10 } },
      { requirement: 25, bonus: { type: 'all', value: 0.15 } },
    ],
    tiers: ['common', 'uncommon', 'rare', 'epic', 'legendary']
  },

  golden_collection: {
    name: "Colección Dorada",
    description: "Gold variant cards",
    icon: "star",
    bonuses: [
      { requirement: 3, bonus: { type: 'income', value: 0.15 } },
      { requirement: 10, bonus: { type: 'income', value: 0.25 } },
      { requirement: 20, bonus: { type: 'income', value: 0.40 } },
    ],
    tiers: ['silver', 'gold'],
    specialVariant: true
  },

  silver_screen: {
    name: "Pantalla de Plata",
    description: "Silver variant cards",
    icon: "silver",
    bonuses: [
      { requirement: 5, bonus: { type: 'income', value: 0.08 } },
      { requirement: 15, bonus: { type: 'income', value: 0.12 } },
      { requirement: 30, bonus: { type: 'income', value: 0.20 } },
    ],
    tiers: ['silver', 'gold'],
    specialVariant: true
  },

  legendary_hunter: {
    name: "Cazador Legendario",
    description: "Legendary cards",
    icon: "trophy",
    bonuses: [
      { requirement: 1, bonus: { type: 'income', value: 0.10 } },
      { requirement: 5, bonus: { type: 'income', value: 0.20 } },
      { requirement: 10, bonus: { type: 'income', value: 0.35 } },
    ],
    tiers: ['legendary']
  },

  epic_adventure: {
    name: "Aventura Épica",
    description: "Epic cards",
    icon: "diamond",
    bonuses: [
      { requirement: 3, bonus: { type: 'income', value: 0.08 } },
      { requirement: 10, bonus: { type: 'income', value: 0.15 } },
      { requirement: 20, bonus: { type: 'income', value: 0.25 } },
    ],
    tiers: ['epic']
  },

  rarest_of_rare: {
    name: "Más Raro que Raro",
    description: "Rare cards",
    icon: "gem",
    bonuses: [
      { requirement: 5, bonus: { type: 'income', value: 0.05 } },
      { requirement: 15, bonus: { type: 'income', value: 0.10 } },
      { requirement: 30, bonus: { type: 'income', value: 0.15 } },
    ],
    tiers: ['rare']
  }
};

export class CollectionSystem {
  constructor() {
    this.cardsByZone = {
      residential: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
      park: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
      commerce: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
      industry: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 }
    };

    this.cardsByVariant = {
      normal: { count: 0, variants: [] },
      silver: { count: 0, variants: [] },
      gold: { count: 0, variants: [] }
    };

    this.setProgress = {};
    this.unlockedBonuses = [];

    this.totalCardsCollected = 0;
    this.uniqueCards = 0;
  }

  trackCard(card) {
    for (const quad of card.quadrants) {
      if (quad.type !== 'empty' && this.cardsByZone[quad.type]) {
        this.cardsByZone[quad.type][card.tier]++;
        this.totalCardsCollected++;
      }
    }

    if (this.cardsByVariant[card.variant]) {
      this.cardsByVariant[card.variant].count++;
      this.cardsByVariant[card.variant].variants.push({
        tier: card.tier,
        types: card.quadrants.map(q => q.type),
        id: card.id
      });
    }

    this._recalculateSets();
  }

  _recalculateSets() {
    for (const [setId, set] of Object.entries(CARD_SETS)) {
      let count = 0;

      if (set.specialVariant) {
        count = this.cardsByVariant[set.tiers[0]].count +
                this.cardsByVariant[set.tiers[1]].count;
      } else {
        for (const tier of set.tiers) {
          for (const zoneType of Object.keys(this.cardsByZone)) {
            count += this.cardsByZone[zoneType][tier];
          }
        }
      }

      let highestCompleted = -1;
      for (let i = 0; i < set.bonuses.length; i++) {
        if (count >= set.bonuses[i].requirement) {
          highestCompleted = i;
        }
      }

      this.setProgress[setId] = {
        count,
        highestCompleted,
        totalBonuses: set.bonuses.length,
        nextThreshold: highestCompleted < set.bonuses.length - 1
          ? set.bonuses[highestCompleted + 1].requirement
          : null,
        progressPercent: (() => {
          if (highestCompleted >= set.bonuses.length - 1) return 100;
          const nextReq = set.bonuses[highestCompleted + 1].requirement;
          const prevReq = highestCompleted >= 0 ? set.bonuses[highestCompleted].requirement : 0;
          return Math.min(100, ((count - prevReq) / (nextReq - prevReq)) * 100);
        })()
      };
    }

    this._updateUnlockedBonuses();
  }

  _updateUnlockedBonuses() {
    this.unlockedBonuses = [];

    for (const [setId, progress] of Object.entries(this.setProgress)) {
      if (progress.highestCompleted >= 0) {
        const set = CARD_SETS[setId];
        const bonus = set.bonuses[progress.highestCompleted].bonus;
        this.unlockedBonuses.push({
          id: setId,
          ...bonus,
          source: set.name
        });
      }
    }
  }

  getActiveBonuses() {
    return this.unlockedBonuses;
  }

  /** Alias for collection-panel compatibility */
  getCollectionProgress() {
    const summary = this.getCollectionSummary();
    return {
      total: summary.totalSets,
      collected: summary.setsCompleted,
      unique: summary.uniqueCards
    };
  }

  /** Returns category groupings for collection-panel */
  getCategories() {
    return Object.keys(this.cardsByZone).map(zone => ({
      zone,
      counts: this.cardsByZone[zone]
    }));
  }

  getSetProgress(setId) {
    return this.setProgress[setId] || { count: 0, highestCompleted: -1 };
  }

  getCollectionSummary() {
    const sets = [];
    for (const [setId, progress] of Object.entries(this.setProgress)) {
      const set = CARD_SETS[setId];
      sets.push({
        id: setId,
        name: set.name,
        icon: set.icon,
        description: set.description,
        ...progress,
        isComplete: progress.highestCompleted === set.bonuses.length - 1
      });
    }

    return {
      totalCardsCollected: this.totalCardsCollected,
      uniqueCards: this.uniqueCards,
      setsCompleted: sets.filter(s => s.isComplete).length,
      totalSets: Object.keys(CARD_SETS).length,
      sets,
      variants: {
        normal: this.cardsByVariant.normal.count,
        silver: this.cardsByVariant.silver.count,
        gold: this.cardsByVariant.gold.count
      },
      zones: this.cardsByZone
    };
  }

  getRecentCards(count = 20) {
    const allCards = [
      ...this.cardsByVariant.normal.variants.slice(-10),
      ...this.cardsByVariant.silver.variants.slice(-10),
      ...this.cardsByVariant.gold.variants.slice(-10)
    ];
    return allCards.slice(-count);
  }

  serialize() {
    return {
      cardsByZone: this.cardsByZone,
      cardsByVariant: {
        normal: { count: this.cardsByVariant.normal.count },
        silver: { count: this.cardsByVariant.silver.count },
        gold: { count: this.cardsByVariant.gold.count }
      },
      totalCardsCollected: this.totalCardsCollected,
      uniqueCards: this.uniqueCards
    };
  }

  deserialize(data) {
    this.cardsByZone = data.cardsByZone || this.cardsByZone;
    if (data.cardsByVariant) {
      this.cardsByVariant.normal.count = data.cardsByVariant.normal?.count || 0;
      this.cardsByVariant.silver.count = data.cardsByVariant.silver?.count || 0;
      this.cardsByVariant.gold.count = data.cardsByVariant.gold?.count || 0;
    }
    this.totalCardsCollected = data.totalCardsCollected || 0;
    this.uniqueCards = data.uniqueCards || 0;
    this._recalculateSets();
  }
}

export const collectionSystem = new CollectionSystem();