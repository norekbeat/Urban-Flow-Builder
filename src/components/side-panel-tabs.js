import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

import './shop-panel.js';
import './daily-challenge-panel.js';
import './compact-stats.js';
import './upgrade-panel.js';
import './economic-dashboard.js';
import './stats-panel.js';
import './special-buildings-panel.js';

export class SidePanelTabs extends LitElement {
  static properties = {
    _activeTab: { type: String, state: true },
    shop: { type: Object },
    money: { type: Number },
    unlocks: { type: Object },
    handSize: { type: Number },
    challenge: { type: Object },
    streakCount: { type: Number },
    longestStreak: { type: Number },
    upgrades: { type: Object, hasChanged: () => true },
    prestigeCount: { type: Number },
    stats: { type: Object },
    prestige: { type: Object, hasChanged: () => true },
    achievementsCount: { type: Number },
    metaProgression: { type: Object },
    gameState: { type: Object, hasChanged: () => true },
    statistics: { type: Object, hasChanged: () => true },
    eventScheduler: { type: Object },
    collectionSystem: { type: Object },
    demand: { type: Object },
    specialBuildings: { type: Object },
    onCardBought: { type: Object },
    onUpgradeBought: { type: Object },
    onPrestigeActivated: { type: Object },
    onExportSave: { type: Object },
    onImportSave: { type: Object },
    onGameReset: { type: Object },
    onOpenAchievements: { type: Object },
    onSpecialBuildingPurchased: { type: Object },
    onSpecialBuildingRepair: { type: Object }
  };

  static styles = css`
    :host {
      display: block;
      font-family: var(--font-sans);
      box-sizing: border-box;
    }

    .tabs-container {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .tab-buttons {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }

    .tab-btn {
      padding: 10px 4px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-card);
      border-radius: var(--radius-md);
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
      transition: all var(--transition-fast) ease;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      box-shadow: var(--shadow-sm);
      white-space: nowrap;
      overflow: hidden;
      min-width: 0;
    }

    .tab-btn svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .tab-btn:hover {
      border-color: var(--primary);
      color: var(--primary);
      background: var(--neutral-50);
      transform: translateY(-1px);
      box-shadow: 0 4px 8px var(--primary-glow);
    }

    .tab-btn.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
      box-shadow: 0 4px 12px var(--primary-glow);
      transform: translateY(-1px);
    }

    .tab-btn.active svg {
      filter: brightness(0) invert(1);
    }

    .tab-btn span:first-child {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tab-btn span:last-child {
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
    }

    .tab-btn.active span:first-child svg {
      filter: brightness(0) invert(1);
    }

    .tab-content {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .tab-panel {
      display: none;
    }

    .tab-panel.active {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 100%;
    }

    .tab-inner {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .tab-divider {
      height: 1px;
      background: var(--border-color);
      margin: 4px 0;
    }



  `;

  constructor() {
    super();
    this._activeTab = 'inicio';
    this.shop = null;
    this.money = 0;
    this.unlocks = {};
    this.handSize = 0;
    this.challenge = null;
    this.streakCount = 0;
    this.longestStreak = 0;
    this.upgrades = {};
    this.prestigeCount = 0;
    this.stats = {};
    this.prestige = {};
    this.achievementsCount = 0;
    this.metaProgression = {};
    this.gameState = {};
    this.statistics = {};
    this.eventScheduler = null;
    this.collectionSystem = null;
    this.demand = {};
    this.onCardBought = null;
    this.onUpgradeBought = null;
    this.onPrestigeActivated = null;
    this.onExportSave = null;
    this.onImportSave = null;
    this.onGameReset = null;
    this.onOpenAchievements = null;
  }

  _handleCardBought(e) {
    if (this.onCardBought) {
      this.onCardBought(e);
    }
  }

  _handleUpgradeBought(e) {
    if (this.onUpgradeBought) {
      this.onUpgradeBought(e);
    }
  }

  _handlePrestigeActivated(e) {
    if (this.onPrestigeActivated) {
      this.onPrestigeActivated(e);
    }
  }

  _handleExportSave(e) {
    if (this.onExportSave) {
      this.onExportSave(e);
    }
  }

  _handleImportSave(e) {
    const file = e.detail?.file || (e.target?.files && e.target.files[0]);
    if (file && this.onImportSave) {
      this.onImportSave(file);
    }
  }

  _handleGameReset(e) {
    if (this.onGameReset) {
      this.onGameReset(e);
    }
  }

  _handleOpenAchievements(e) {
    if (this.onOpenAchievements) {
      this.onOpenAchievements(e);
    }
  }

  _handleSpecialBuildingPurchased(e) {
    if (this.onSpecialBuildingPurchased) {
      this.onSpecialBuildingPurchased(e.detail.buildingId);
    }
  }

  _handleSpecialBuildingRepair(e) {
    if (this.onSpecialBuildingRepair) {
      this.onSpecialBuildingRepair(e.detail.buildingId);
    }
  }

  _renderTab1() {
    return html`
      <div class="tab-inner">
        <shop-panel
          .shop=${this.shop}
          .money=${this.money}
          .unlocks=${this.unlocks}
          .handSize=${this.handSize}
          .gameState=${this.gameState}
          @card-bought=${this._handleCardBought}
        ></shop-panel>

        <daily-challenge-panel
          .challenge=${this.challenge}
          .streakCount=${this.streakCount}
          .longestStreak=${this.longestStreak}
        ></daily-challenge-panel>

        <compact-stats
          .stats=${this.stats}
          .activeEvents=${this.eventScheduler?.activeEventsCount || 0}
          .collectionBonuses=${this.collectionSystem?.getActiveBonus?.() || 0}
        ></compact-stats>

        <stats-panel
          .stats=${this.stats}
          .prestige=${this.prestige}
          .unlocks=${this.unlocks}
          .upgrades=${this.upgrades}
          .achievementsCount=${this.achievementsCount}
          .metaProgression=${this.metaProgression}
          .activeEventsCount=${this.eventScheduler?.activeEventsCount || 0}
          @prestige-activated=${this._handlePrestigeActivated}
          @export-save=${this._handleExportSave}
          @import-save=${this._handleImportSave}
          @game-reset=${this._handleGameReset}
          @open-achievements=${this._handleOpenAchievements}
        ></stats-panel>
      </div>
    `;
  }

  _renderTab2() {
    return html`
      <upgrade-panel
        .upgrades=${this.upgrades}
        .money=${this.money}
        .prestigeCount=${this.prestigeCount}
        @upgrade-bought=${this._handleUpgradeBought}
      ></upgrade-panel>
    `;
  }

  _renderTab3() {
    return html`
      <div class="tab-inner">
        <economic-dashboard
          .gameState=${this.gameState}
          .statistics=${this.statistics}
          .eventScheduler=${this.eventScheduler}
          .collectionSystem=${this.collectionSystem}
          .demand=${this.demand}
          .upgrades=${this.upgrades}
          .prestige=${this.prestige}
        ></economic-dashboard>
      </div>
    `;
  }

  _renderTab4() {
    const specialB = this.specialBuildings || {};
    return html`
      <div class="tab-inner">
        <special-buildings-panel
          .gameState=${this.gameState}
          .money=${this.money}
          .population=${this.gameState?.citizens || 0}
          .placedBuildings=${specialB.placed || []}
          .purchasedIds=${specialB.purchased || []}
          @special-building-purchased=${this._handleSpecialBuildingPurchased}
          @special-building-repair=${this._handleSpecialBuildingRepair}
        ></special-buildings-panel>
      </div>
    `;
  }

  render() {
    return html`
      <div class="tabs-container">
        <div class="tab-buttons">
          <button
            class="tab-btn ${this._activeTab === 'inicio' ? 'active' : ''}"
            @click=${() => this._activeTab = 'inicio'}
          >
            <span>${unsafeHTML(getIcon('shop'))}</span>
            <span>Inicio</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === 'mejoras' ? 'active' : ''}"
            @click=${() => this._activeTab = 'mejoras'}
          >
            <span>${unsafeHTML(getIcon('upgrade'))}</span>
            <span>Mejoras</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === 'estadisticas' ? 'active' : ''}"
            @click=${() => this._activeTab = 'estadisticas'}
          >
            <span>${unsafeHTML(getIcon('stats'))}</span>
            <span>Stats</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === 'edificios' ? 'active' : ''}"
            @click=${() => this._activeTab = 'edificios'}
          >
            <span>${unsafeHTML(getIcon('bank'))}</span>
            <span>Edificios</span>
          </button>
        </div>

        <div class="tab-content">
          <div class="tab-panel ${this._activeTab === 'inicio' ? 'active' : ''}">
            ${this._renderTab1()}
          </div>
          <div class="tab-panel ${this._activeTab === 'mejoras' ? 'active' : ''}">
            ${this._renderTab2()}
          </div>
          <div class="tab-panel ${this._activeTab === 'estadisticas' ? 'active' : ''}">
            ${this._renderTab3()}
          </div>
          <div class="tab-panel ${this._activeTab === 'edificios' ? 'active' : ''}">
            ${this._renderTab4()}
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('side-panel-tabs', SidePanelTabs);