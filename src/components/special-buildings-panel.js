import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { SPECIAL_BUILDINGS } from '../game/SpecialBuildings.js';
import { getIcon } from '../assets/GameIcons.js';

export class SpecialBuildingsPanel extends LitElement {
  static properties = {
    gameState: { type: Object },
    money: { type: Number },
    population: { type: Number },
    placedBuildings: { type: Array },
    purchasedIds: { type: Array }
  };

  static styles = css`
    :host {
      display: block;
      font-family: var(--font-sans);
    }

    .panel {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-md);
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .panel-title {
      font-size: var(--font-size-md);
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .panel-title svg {
      width: 20px;
      height: 20px;
    }

    .money-display {
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--secondary);
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .money-display svg {
      width: 16px;
      height: 16px;
    }

    .buildings-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .building-item {
      background: var(--neutral-50);
      border-radius: var(--radius-md);
      padding: 12px;
      border: 1px solid var(--border-color);
      transition: all var(--transition-fast) ease;
    }

    .building-item.locked {
      opacity: 0.5;
      background: var(--neutral-100);
    }

    .building-item.purchased {
      border-color: var(--primary);
      background: var(--primary-light);
    }

    .building-item.placed {
      border-color: var(--secondary);
      background: var(--secondary-light);
    }

    .building-item.disabled {
      border-color: var(--danger);
      background: var(--danger-light);
    }

    .building-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .building-name {
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .building-category {
      font-size: var(--font-size-xs);
      padding: 2px 6px;
      border-radius: var(--radius-xs);
      font-weight: 600;
    }

    .category-small {
      background: var(--primary-light);
      color: var(--primary);
    }

    .category-large {
      background: #f5f3ff;
      color: #7c3aed;
    }

    .building-stats {
      display: flex;
      gap: 12px;
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .stat svg {
      width: 14px;
      height: 14px;
    }

    .stat-happiness {
      color: var(--warning);
    }

    .stat-maintenance {
      color: var(--danger);
    }

    .stat-prestige {
      color: #8b5cf6;
    }

    .building-actions {
      display: flex;
      gap: 8px;
    }

    .buy-button, .repair-button, .placed-badge {
      flex: 1;
      padding: 8px 12px;
      border: none;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast) ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .buy-button {
      background: var(--primary);
      color: var(--text-inverse);
    }

    .buy-button:hover:not(:disabled) {
      background: var(--primary-hover);
    }

    .buy-button:disabled {
      background: var(--neutral-400);
      cursor: not-allowed;
    }

    .repair-button {
      background: var(--warning);
      color: var(--text-inverse);
    }

    .repair-button:hover {
      background: var(--warning-hover);
    }

    .placed-badge {
      background: var(--secondary);
      color: var(--text-inverse);
    }

    .lock-info {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      text-align: center;
      padding: 4px;
    }

    .happiness-bonus {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: var(--font-size-sm);
      color: var(--warning);
      font-weight: 600;
    }

    .no-town-hall-warning {
      background: var(--warning-light);
      border: 1px solid var(--warning);
      border-radius: var(--radius-md);
      padding: 12px;
      text-align: center;
      font-size: var(--font-size-sm);
      color: var(--warning-hover);
      margin-bottom: 12px;
    }

    .unlock-req {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      margin-top: 4px;
    }
  `;

  constructor() {
    super();
    this.gameState = null;
    this.money = 0;
    this.population = 0;
    this.placedBuildings = [];
    this.purchasedIds = [];
  }

  _getBuildingsByStatus() {
    const buildings = Object.values(SPECIAL_BUILDINGS);
    const result = {
      locked: [],
      available: [],
      purchased: [],
      placed: [],
      disabled: []
    };

    for (const b of buildings) {
      const isPlaced = this.placedBuildings.some(p => p.id === b.id);
      const isPurchased = this.purchasedIds.includes(b.id);
      const isUnlocked = b.unlockPopulation <= this.population;
      const placedObj = this.placedBuildings.find(p => p.id === b.id);
      const isDisabled = placedObj?.isDisabled || false;

      if (isPlaced) {
        if (isDisabled) {
          result.disabled.push({ ...b, placedObj });
        } else {
          result.placed.push({ ...b, placedObj });
        }
      } else if (isPurchased) {
        result.purchased.push(b);
      } else if (isUnlocked) {
        result.available.push(b);
      } else {
        result.locked.push(b);
      }
    }

    return result;
  }

  _canBuyBuilding(building) {
    if (!this._hasTownHall()) return false;
    if (building.unlockPopulation > this.population) return false;
    if (this.placedBuildings.some(p => p.id === building.id)) return false;
    if (this.purchasedIds.includes(building.id)) return false;
    if (this.money < building.cost) return false;
    return true;
  }

  _hasTownHall() {
    return this.placedBuildings.some(p => p.id === 'town_hall' && !p.isDisabled);
  }

  _handleBuy(building) {
    this.dispatchEvent(new CustomEvent('special-building-purchased', {
      detail: { buildingId: building.id },
      bubbles: true,
      composed: true
    }));
  }

  _handleRepair(buildingId) {
    this.dispatchEvent(new CustomEvent('special-building-repair', {
      detail: { buildingId },
      bubbles: true,
      composed: true
    }));
  }

  _renderBuildingItem(building, status) {
    const canBuy = this._canBuyBuilding(building);
    const isDisabled = building.placedObj?.isDisabled || false;

    let statusClass = '';
    if (status === 'locked') statusClass = 'locked';
    else if (status === 'purchased') statusClass = 'purchased';
    else if (status === 'placed') statusClass = 'placed';
    else if (status === 'disabled') statusClass = 'disabled';

    return html`
      <div class="building-item ${statusClass}">
        <div class="building-header">
          <span class="building-name">
            ${building.name}
            <span class="building-category category-${building.category.toLowerCase()}">${building.category}</span>
          </span>
        </div>

        <div class="building-stats">
          <span class="stat stat-happiness">
            ${unsafeHTML(getIcon('happiness'))} +${building.effects?.happiness || 0} felicidad
          </span>
          ${building.maintenance > 0 ? html`
            <span class="stat stat-maintenance">
              ${unsafeHTML(getIcon('money'))} $${building.maintenance}/ciclo
            </span>
          ` : ''}
          ${building.prestige > 0 ? html`
            <span class="stat stat-prestige">
              ${unsafeHTML(getIcon('star'))} +${building.prestige} prestige
            </span>
          ` : ''}
        </div>

        ${status === 'locked' ? html`
          <div class="lock-info">
            ${building.isFirstBuilding ? 'Se obtiene al inicio' : `Requiere ${building.unlockPopulation} ciudadanos`}
          </div>
        ` : ''}

        ${status === 'available' ? html`
          <div class="building-actions">
            <button
              class="buy-button"
              ?disabled=${!canBuy}
              @click=${() => this._handleBuy(building)}
            >
              ${unsafeHTML(getIcon('buy'))} $${building.cost}
            </button>
          </div>
          ${!canBuy && building.cost > 0 ? html`
            <div class="unlock-req">
              ${!this._hasTownHall() ? 'Necesitas Ayuntamiento activo' : 'No tienes suficiente dinero'}
            </div>
          ` : ''}
        ` : ''}

        ${status === 'purchased' ? html`
          <div class="placed-badge">
            ${unsafeHTML(getIcon('check'))} En mano - Arrastra al mapa
          </div>
        ` : ''}

        ${status === 'placed' ? html`
          <div class="placed-badge">
            ${unsafeHTML(getIcon('check'))} ✓ Colocado
          </div>
        ` : ''}

        ${status === 'disabled' ? html`
          <div class="building-actions">
            <button
              class="repair-button"
              @click=${() => this._handleRepair(building.id)}
            >
              ${unsafeHTML(getIcon('repair'))} Reparar ($${Math.floor(building.cost * 0.5)})
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  render() {
    const buildingsByStatus = this._getBuildingsByStatus();
    const hasTownHall = this._hasTownHall();

    return html`
      <div class="panel">
        <div class="panel-header">
          <span class="panel-title">
            ${unsafeHTML(getIcon('building'))} Edificios Especiales
          </span>
          <span class="money-display">
            ${unsafeHTML(getIcon('money'))} ${Math.floor(this.money)}
          </span>
        </div>

        ${!hasTownHall ? html`
          <div class="no-town-hall-warning">
            ⚠️ Coloca el Ayuntamiento para desbloquear la compra de cartas
          </div>
        ` : ''}

        <div class="buildings-list">
          ${buildingsByStatus.placed.map(b => this._renderBuildingItem(b, 'placed'))}
          ${buildingsByStatus.purchased.map(b => this._renderBuildingItem(b, 'purchased'))}
          ${buildingsByStatus.disabled.map(b => this._renderBuildingItem(b, 'disabled'))}
          ${buildingsByStatus.available.map(b => this._renderBuildingItem(b, 'available'))}
          ${buildingsByStatus.locked.map(b => this._renderBuildingItem(b, 'locked'))}
        </div>
      </div>
    `;
  }
}

customElements.define('special-buildings-panel', SpecialBuildingsPanel);