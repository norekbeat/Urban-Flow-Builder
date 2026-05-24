import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { collectionSystem } from '../game/CollectionSystem.js';
import { getIcon } from '../assets/GameIcons.js';

export class SetBonusDisplay extends LitElement {
  static properties = {
    bonuses: { type: Array, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      top: 60px;
      right: 336px;
      z-index: 500;
      display: flex;
      flex-direction: column;
      gap: 4px;
      pointer-events: auto;
    }

    .bonus-container {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 10px;
      padding: 4px 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .bonus-container:hover {
      transform: translateY(-1px);
      background: #ffffff;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
      border-color: rgba(16, 185, 129, 0.25);
    }

    .bonus-icon {
      font-size: 14px;
      display: flex;
      align-items: center;
    }

    .bonus-icon svg {
      width: 14px !important;
      height: 14px !important;
    }

    .bonus-value {
      font-size: 11px;
      font-weight: 700;
      color: #10b981;
      line-height: 1.1;
    }

    .bonus-label {
      font-size: 9px;
      color: #64748B;
      line-height: 1;
    }

    .new-bonus {
      animation: bonusPulse 0.5s ease-out;
    }

    @keyframes bonusPulse {
      0% {
        transform: scale(1.15);
        box-shadow: 0 0 20px rgba(16, 185, 129, 0.4);
      }
      100% {
        transform: scale(1);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
      }
    }

    .tooltip {
      position: absolute;
      top: 100%;
      right: 0;
      margin-top: 6px;
      background: white;
      border-radius: 8px;
      padding: 10px 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      border: 1px solid rgba(226, 232, 240, 0.8);
      min-width: 180px;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s;
    }

    .bonus-container:hover .tooltip {
      opacity: 1;
      visibility: visible;
    }

    .tooltip-title {
      font-size: 11px;
      font-weight: 700;
      color: #181c1e;
      margin-bottom: 6px;
    }

    .tooltip-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .tooltip-item {
      font-size: 10px;
      color: #10b981;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    @media (max-width: 768px) {
      :host {
        top: auto;
        right: 10px;
        bottom: 140px;
      }
    }
  `;

  constructor() {
    super();
    this.bonuses = [];
    this._newBonusIds = new Set();
    this._boundBonusHandler = this._updateBonuses.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this._updateBonuses();
    window.addEventListener('collection-bonus-unlocked', this._boundBonusHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('collection-bonus-unlocked', this._boundBonusHandler);
  }

  _updateBonuses() {
    const newBonuses = collectionSystem.getActiveBonuses();
    for (const bonus of newBonuses) {
      if (!this.bonuses.find(b => b.id === bonus.id)) {
        this._newBonusIds.add(bonus.id);
      }
    }
    this.bonuses = newBonuses;

    setTimeout(() => {
      this._newBonusIds.clear();
    }, 1000);
  }

  _handleClick() {
    window.dispatchEvent(new CustomEvent('open-collection'));
  }

  _getTotalIncomeBonus() {
    let total = 0;
    for (const bonus of this.bonuses) {
      if (bonus.type === 'income' || bonus.type === 'all') {
        total += bonus.value;
      }
    }
    return (total * 100).toFixed(1);
  }

  render() {
    if (this.bonuses.length === 0) {
      return html``;
    }

    const totalBonus = this._getTotalIncomeBonus();

    return html`
      <div class="bonus-container" @click=${this._handleClick}>
        <span class="bonus-icon">${unsafeHTML(getIcon('gift'))}</span>
        <div>
          <div class="bonus-value">+${totalBonus}%</div>
          <div class="bonus-label">Sets (${this.bonuses.length})</div>
        </div>
        <div class="tooltip">
          <div class="tooltip-title">Bonificaciones de Colección</div>
          <div class="tooltip-list">
            ${this.bonuses.map(bonus => html`
              <div class="tooltip-item">
                <span>+${(bonus.value * 100).toFixed(0)}% ${bonus.type}</span>
                <span>(${bonus.source})</span>
              </div>
            `)}
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('set-bonus-display', SetBonusDisplay);