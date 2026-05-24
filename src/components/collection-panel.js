import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { CARD_SETS, collectionSystem } from '../game/CollectionSystem.js';
import { getIcon } from '../assets/GameIcons.js';

export class CollectionPanel extends LitElement {
  static properties = {
    visible: { type: Boolean },
    selectedFilter: { type: String, state: true },
    collection: { type: Object, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 9000;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      pointer-events: auto;
      z-index: 0;
    }

    .panel {
      position: relative;
      background: #F8FAFC;
      border-radius: 16px;
      width: 90%;
      max-width: 900px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      z-index: 1;
      pointer-events: auto;
    }

    .header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-title {
      font-size: 20px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .header-icon svg {
      width: 24px !important;
      height: 24px !important;
      vertical-align: middle;
    }

    .close-btn {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 8px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: white;
      font-size: 20px;
      transition: background 0.2s;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .stats-bar {
      display: flex;
      gap: 24px;
      padding: 16px 24px;
      background: #f7fafd;
      border-bottom: 1px solid #e9ecef;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .stat-icon {
      font-size: 20px;
    }

    .stat-icon svg {
      width: 20px;
      height: 20px;
      vertical-align: middle;
    }

    .stat-value {
      font-size: 18px;
      font-weight: 700;
      color: #181c1e;
    }

    .stat-value svg {
      width: 20px;
      height: 20px;
      vertical-align: middle;
    }

    .stat-label {
      font-size: 12px;
      color: #6c757d;
    }

    .filters {
      display: flex;
      gap: 8px;
      padding: 16px 24px;
      background: #f7fafd;
      overflow-x: auto;
      border-bottom: 1px solid #e9ecef;
    }

    .filter-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 20px;
      background: white;
      color: #6c757d;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .filter-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
    }

    .filter-btn.active {
      background: linear-gradient(135deg, #4361ee 0%, #3651d4 100%);
      color: white;
    }

    .sets-grid {
      flex: 1;
      overflow-y: auto;
      padding: 16px 24px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      align-content: start;
    }

    .set-card {
      background: #f7fafd;
      border-radius: 12px;
      padding: 16px;
      border: 2px solid transparent;
      transition: all 0.2s;
    }

    .set-card:hover {
      border-color: #e9ecef;
      transform: translateY(-2px);
    }

    .set-card.complete {
      border-color: #f59e0b;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(245, 158, 11, 0.1) 100%);
    }

    .set-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .set-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: #e9ecef;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }

    .set-icon svg {
      width: 32px !important;
      height: 32px !important;
    }

    .set-card.complete .set-icon {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }

    .set-info {
      flex: 1;
    }

    .set-name {
      font-size: 14px;
      font-weight: 700;
      color: #181c1e;
      margin-bottom: 2px;
    }

    .set-description {
      font-size: 12px;
      color: #6c757d;
    }

    .set-count {
      font-size: 12px;
      color: #6c757d;
      margin-bottom: 8px;
    }

    .progress-bar {
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 8px;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4361ee 0%, #7289da 100%);
      transition: width 0.3s ease;
    }

    .set-card.complete .progress-fill {
      background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
    }

    .bonus-info {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #10b981;
      font-weight: 600;
    }

    .bonus-active {
      color: #10b981;
    }

    .bonus-next {
      color: #6c757d;
    }

    .active-bonuses {
      padding: 16px 24px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(16, 185, 129, 0.1) 100%);
      border-top: 1px solid #e9ecef;
    }

    .bonuses-title {
      font-size: 14px;
      font-weight: 700;
      color: #181c1e;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .bonuses-title svg {
      width: 20px !important;
      height: 20px !important;
      vertical-align: middle;
    }

    .bonuses-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .bonus-tag {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 600;
    }

    @media (max-width: 600px) {
      .panel {
        width: 95%;
        max-height: 90vh;
      }

      .sets-grid {
        grid-template-columns: 1fr;
      }

      .stats-bar {
        flex-wrap: wrap;
        gap: 12px;
      }
    }
  `;

  constructor() {
    super();
    this.visible = false;
    this.selectedFilter = 'all';
    this.collection = {};
  }

  connectedCallback() {
    super.connectedCallback();
    this._updateCollection();
  }

  _updateCollection() {
    this.collection = collectionSystem.getCollectionSummary();
    this.requestUpdate();
  }

  _handleClose() {
    this.visible = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  _handleFilterClick(filter) {
    this.selectedFilter = filter;
  }

  _getFilteredSets() {
    const sets = this.collection.sets || [];

    switch (this.selectedFilter) {
      case 'zone':
        return sets.filter(s => !CARD_SETS[s.id]?.specialVariant);
      case 'variant':
        return sets.filter(s => CARD_SETS[s.id]?.specialVariant);
      case 'complete':
        return sets.filter(s => s.isComplete);
      case 'incomplete':
        return sets.filter(s => !s.isComplete);
      default:
        return sets;
    }
  }

  _getActiveBonusTotal() {
    const bonuses = collectionSystem.getActiveBonuses();
    let totalIncomeBonus = 0;
    for (const bonus of bonuses) {
      if (bonus.type === 'income' || bonus.type === 'all') {
        totalIncomeBonus += bonus.value * 100;
      }
    }
    return totalIncomeBonus.toFixed(1);
  }

  render() {
    if (!this.visible) {
      return html``;
    }

    const { total, collected, unique } = collectionSystem.getCollectionProgress();
    const categories = collectionSystem.getCategories();
    const filteredSets = this._getFilteredSets();
    const activeBonuses = collectionSystem.getActiveBonuses();
    const totalBonus = this._getActiveBonusTotal();

    return html`
      <div class="overlay" @click=${this._handleClose}></div>
      <div class="panel">
        <div class="header">
          <div class="header-title">
            <span class="header-icon">${unsafeHTML(getIcon('cat_collection'))}</span> Colección (${this.collection.setsCompleted || 0}/${this.collection.totalSets || 0} conjuntos)
          </div>
          <button class="close-btn" @click=${this._handleClose}>×</button>
        </div>

        <div class="stats-bar">
          <div class="stat-item">
            <span class="stat-icon">🃏</span>
            <div>
              <div class="stat-value">${this.collection.totalCardsCollected || 0}</div>
              <div class="stat-label">Cartas Recolectadas</div>
            </div>
          </div>
          <div class="stat-item">
            <span class="stat-icon">${unsafeHTML(getIcon('sparkle'))}</span>
            <div>
              <div class="stat-value">+${totalBonus}%</div>
              <div class="stat-label">Bonus de Ingreso</div>
            </div>
          </div>
          <div class="stat-item">
            <span class="stat-icon">${unsafeHTML(getIcon('silver'))}</span>
            <div>
              <div class="stat-value">${this.collection.variants?.silver || 0}</div>
              <div class="stat-label">Plata</div>
            </div>
          </div>
          <div class="stat-item">
            <span class="stat-icon">${unsafeHTML(getIcon('star'))}</span>
            <div>
              <div class="stat-value">${this.collection.variants?.gold || 0}</div>
              <div class="stat-label">Oro</div>
            </div>
          </div>
        </div>

        <div class="filters">
          <button
            class="filter-btn ${this.selectedFilter === 'all' ? 'active' : ''}"
            @click=${() => this._handleFilterClick('all')}
          >
            Todos
          </button>
          <button
            class="filter-btn ${this.selectedFilter === 'zone' ? 'active' : ''}"
            @click=${() => this._handleFilterClick('zone')}
          >
            Por Zona
          </button>
          <button
            class="filter-btn ${this.selectedFilter === 'variant' ? 'active' : ''}"
            @click=${() => this._handleFilterClick('variant')}
          >
            Por Variante
          </button>
          <button
            class="filter-btn ${this.selectedFilter === 'complete' ? 'active' : ''}"
            @click=${() => this._handleFilterClick('complete')}
          >
            Completados
          </button>
          <button
            class="filter-btn ${this.selectedFilter === 'incomplete' ? 'active' : ''}"
            @click=${() => this._handleFilterClick('incomplete')}
          >
            En Progreso
          </button>
        </div>

        <div class="sets-grid">
          ${filteredSets.map(set => {
            const setDef = CARD_SETS[set.id];
            const nextBonus = set.highestCompleted < set.totalBonuses - 1
              ? setDef.bonuses[set.highestCompleted + 1]
              : null;
            const currentBonus = set.highestCompleted >= 0
              ? setDef.bonuses[set.highestCompleted]
              : null;

            return html`
              <div class="set-card ${set.isComplete ? 'complete' : ''}">
                <div class="set-header">
                  <div class="set-icon">${unsafeHTML(getIcon(setDef.icon) || getIcon('box'))}</div>
                  <div class="set-info">
                    <div class="set-name">${setDef.name}</div>
                    <div class="set-description">${setDef.description}</div>
                  </div>
                </div>
                <div class="set-count">${set.count} cartas</div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${Math.min(100, set.progressPercent)}%"></div>
                </div>
                ${currentBonus ? html`
                  <div class="bonus-info bonus-active">
                    <span>${unsafeHTML(getIcon('checkmark'))}</span>
                    <span>+${(currentBonus.bonus.value * 100).toFixed(0)}% ${currentBonus.bonus.type}</span>
                  </div>
                ` : html`
                  <div class="bonus-info bonus-next">
                    <span>Siguiente: ${nextBonus ? `+${(nextBonus.bonus.value * 100).toFixed(0)}%` : 'Completo'}</span>
                  </div>
                `}
              </div>
            `;
          })}
        </div>

        ${activeBonuses.length > 0 ? html`
          <div class="active-bonuses">
            <div class="bonuses-title">
              <span>${unsafeHTML(getIcon('gift'))}</span>
              <span>Bonuses Activos (${activeBonuses.length})</span>
            </div>
            <div class="bonuses-list">
              ${activeBonuses.map(bonus => html`
                <div class="bonus-tag">
                  +${(bonus.value * 100).toFixed(0)}% ${bonus.type} de ${bonus.source}
                </div>
              `)}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }
}

customElements.define('collection-panel', CollectionPanel);