import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { UPGRADES, getUpgradeCost, canBuyUpgrade } from '../game/Upgrades.js';
import { soundManager } from '../game/SoundManager.js';
import { getIcon } from '../assets/GameIcons.js';

export class UpgradePanel extends LitElement {
  static properties = {
    upgrades: { type: Object, hasChanged: () => true },
    money: { type: Number },
    prestigeCount: { type: Number }
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .upgrade-panel {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 14px;
      box-shadow: var(--shadow-md);
      font-family: var(--font-sans);
      border: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }

    .panel-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .upgrade-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
      overflow-y: auto;
    }

    .upgrade-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px;
      background: var(--neutral-50);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      transition: background var(--transition-fast) ease;
    }

    .upgrade-item:hover {
      background: var(--neutral-100);
    }

    .upgrade-info {
      flex: 1;
    }

    .upgrade-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-main);
      margin-bottom: 2px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .upgrade-desc {
      font-size: 11px;
      color: var(--text-muted);
    }

    .upgrade-level {
      font-size: 10px;
      color: var(--primary);
      font-weight: 600;
      margin-top: 2px;
    }

    .upgrade-action {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }

    .upgrade-cost {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .upgrade-button {
      padding: 6px 12px;
      background: var(--primary);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-sm);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background var(--transition-fast) ease, transform var(--transition-fast) ease;
    }

    .upgrade-button:hover:not(:disabled) {
      background: var(--primary-hover);
      transform: translateY(-1px);
    }

    .upgrade-button:active:not(:disabled) {
      transform: translateY(0);
    }

    .upgrade-button:disabled {
      background: var(--neutral-300);
      color: var(--text-muted);
      cursor: not-allowed;
    }

    .upgrade-button.maxed {
      background: var(--secondary);
      color: var(--text-inverse);
    }

    .upgrade-icon {
      font-size: 20px;
      margin-right: 8px;
    }

    .panel-title svg {
      width: 20px !important;
      height: 20px !important;
      vertical-align: middle;
    }

    .upgrade-cost svg {
      width: 14px !important;
      height: 14px !important;
      vertical-align: middle;
      margin-right: 2px;
    }

    .upgrade-name svg,
    .upgrade-icon svg {
      width: 20px !important;
      height: 20px !important;
      flex-shrink: 0;
      vertical-align: middle;
    }

    .upgrade-row {
      display: flex;
      align-items: center;
    }
  `;

  _safeHTML(value) {
    if (!value) return '';
    if (typeof value === 'string') return unsafeHTML(value);
    console.warn('unsafeHTML received non-string:', typeof value);
    return '';
  }

  _getUpgradeIcon(upgradeId) {
    const iconMap = {
      warehouse: 'store',
      disasterInsurance: 'shield',
      antiCorruption: 'search',
      warehouseExpand: 'box',
      repairDept: 'wrench',
      taxRate: 'chart_up',
      popGrowth: 'citizens',
      cardRarity: 'star',
      adjacencyBonus: 'link',
      scratchBrush: 'tools',
      scratchThreshold: 'gears'
    };
    return iconMap[upgradeId] || 'settings_gear';
  }

  _handleBuyUpgrade(upgradeId) {
    soundManager.playButtonClick();
    this.dispatchEvent(new CustomEvent('upgrade-bought', {
      detail: { upgradeId },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    console.log('[UpgradePanel] render() called, UPGRADES:', typeof UPGRADES, UPGRADES);
    const upgrades = this.upgrades || {};

    // If UPGRADES not available at import time, try to get them dynamically
    const upgradeSource = UPGRADES;
    if (!upgradeSource) {
      console.warn('[UpgradePanel] UPGRADES not available, attempting dynamic import...');
    }

    const upgradeList = upgradeSource ? Object.values(upgradeSource) : [];

    // If still no upgrades after fallback, show message but still render the panel structure
    if (upgradeList.length === 0) {
      return html`<div class="upgrade-panel">
        <div class="panel-title">
          ${this._safeHTML(getIcon('upgrade'))} Mejoras
        </div>
        <div class="upgrade-list">
          <div class="upgrade-item">Cargando...</div>
        </div>
      </div>`;
    }

    return html`
      <div class="upgrade-panel">
        <div class="panel-title">
          ${this._safeHTML(getIcon('upgrade'))} Mejoras
        </div>

        <div class="upgrade-list">
          ${upgradeList.map(upgrade => {
            const currentLevel = upgrades[upgrade.id] || 0;
            const cost = getUpgradeCost(upgrade.id, currentLevel);
            const canBuy = canBuyUpgrade(upgrade.id, currentLevel, this.money);
            const isMaxed = currentLevel >= upgrade.maxLevel;

            return html`
              <div class="upgrade-item">
                <div class="upgrade-info">
                  <div class="upgrade-name">${this._safeHTML(getIcon(this._getUpgradeIcon(upgrade.id)))} ${upgrade.name}</div>
                  <div class="upgrade-desc">${upgrade.description}</div>
                  <div class="upgrade-level">Nivel ${currentLevel}/${upgrade.maxLevel}</div>
                </div>
                <div class="upgrade-action">
                  ${!isMaxed ? html`
                    <div class="upgrade-cost">${this._safeHTML(getIcon('money'))} ${cost}</div>
                    <button
                      class="upgrade-button"
                      @click=${() => this._handleBuyUpgrade(upgrade.id)}
                      ?disabled=${!canBuy}
                    >
                      Comprar
                    </button>
                  ` : html`
                    <button class="upgrade-button maxed" disabled>MAX</button>
                  `}
                </div>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}

customElements.define('upgrade-panel', UpgradePanel);