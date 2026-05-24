import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { TIER_DEFINITIONS } from '../game/Terrain.js';
import { soundManager } from '../game/SoundManager.js';
import { getIcon } from '../assets/GameIcons.js';

export class ShopPanel extends LitElement {
  static properties = {
    shop: { type: Object, hasChanged: () => true },
    money: { type: Number },
    unlocks: { type: Object, hasChanged: () => true },
    gameState: { type: Object, hasChanged: () => true },
    _cardState: { type: String, state: true }
  };

  static styles = css`
    :host {
      display: block;
    }

    .shop-panel {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-md);
      font-family: var(--font-sans);
    }

    .shop-title {
      font-size: var(--font-size-md);
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .shop-title svg {
      width: 20px !important;
      height: 20px !important;
    }

    .price svg {
      width: 24px !important;
      height: 24px !important;
      vertical-align: middle;
      margin-right: 4px;
    }

    .buy-button svg {
      width: 16px !important;
      height: 16px !important;
      vertical-align: middle;
      margin-right: 6px;
    }

    .shop-card {
      width: 100%;
      aspect-ratio: 1;
      max-width: 200px;
      margin: 0 auto 16px;
      border-radius: var(--radius-md);
      overflow: hidden;
      cursor: pointer;
      transition: transform var(--transition-fast) ease, box-shadow var(--transition-fast) ease;
      position: relative;
      background: var(--neutral-200);
      perspective: 1000px;
    }

    .shop-card.flipping {
      animation: cardReveal var(--transition-slow) ease-in-out;
    }

    .shop-card.purchasing {
      animation: cardPurchase 0.3s ease-out;
    }

    @keyframes cardReveal {
      0% { transform: scale(1) rotateY(0deg); }
      25% { transform: scale(0.95) rotateY(90deg); }
      50% { transform: scale(1) rotateY(180deg); }
      75% { transform: scale(1.05) rotateY(270deg); }
      100% { transform: scale(1) rotateY(360deg); }
    }

    @keyframes cardPurchase {
      0% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.1); opacity: 0.8; }
      100% { transform: scale(0.9); opacity: 0; }
    }

    .shop-card.flipping .card-back {
      background: linear-gradient(135deg, var(--warning) 0%, var(--danger) 50%, #8B5CF6 100%);
    }

    .shop-card.flipping .card-back::before {
      color: rgba(255, 255, 255, 0.6);
      text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
    }

    .shop-card.flipping .card-back-pattern {
      background: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 10px,
        rgba(255, 255, 255, 0.1) 10px,
        rgba(255, 255, 255, 0.1) 20px
      );
    }

    .shop-card.flipping .tier-badge {
      box-shadow: 0 0 12px var(--warning-glow);
    }

    .shop-card:hover:not(.locked):not(.cannot-afford) {
      transform: scale(1.02);
      box-shadow: var(--shadow-lg);
    }

    .shop-card.locked {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .shop-card.cannot-afford {
      opacity: 0.7;
    }

    .card-back {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, var(--primary) 0%, var(--neutral-800) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 8px;
    }

    .card-back::before {
      content: '?';
      font-size: 64px;
      font-weight: bold;
      color: rgba(255, 255, 255, 0.3);
    }

    .card-back-pattern {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 10px,
        rgba(255, 255, 255, 0.05) 10px,
        rgba(255, 255, 255, 0.05) 20px
      );
    }

    .tier-badge {
      position: absolute;
      top: 8px;
      left: 8px;
      padding: 4px 8px;
      border-radius: var(--radius-xs);
      font-size: var(--font-size-xs);
      font-weight: 700;
      color: var(--text-inverse);
      text-transform: uppercase;
    }

    .tier-common { background: var(--neutral-400); }
    .tier-uncommon { background: var(--secondary); }
    .tier-rare { background: var(--info); }
    .tier-epic { background: #8B5CF6; }
    .tier-legendary { background: var(--warning); }

    .shop-info {
      text-align: center;
      margin-bottom: 12px;
    }

    .price {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--text-main);
    }

    .price-label {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      margin-top: 4px;
    }

    .buy-button {
      width: 100%;
      padding: 12px;
      background: var(--primary);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast) ease;
      position: relative;
      overflow: hidden;
      box-shadow: 0 2px 4px var(--primary-glow);
    }

    .buy-button:active {
      transform: scale(0.95);
    }

    .buy-button:hover:not(:disabled) {
      background: var(--primary-hover);
      box-shadow: 0 4px 8px var(--primary-glow);
    }

    .buy-button:disabled {
      background: var(--neutral-400);
      cursor: not-allowed;
      box-shadow: none;
    }

    .unlock-requirement {
      font-size: var(--font-size-xs);
      color: var(--danger);
      margin-top: 8px;
      text-align: center;
    }

    .hand-size {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border-color);
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      text-align: center;
    }
  `;

  constructor() {
    super();
    this.handSize = 0;
    this._cardState = 'idle';
  }

  _triggerPurchaseAnimation() {
    this._cardState = 'purchasing';
    setTimeout(() => {
      this._cardState = 'flipping';
      setTimeout(() => {
        this._cardState = 'idle';
      }, 500);
    }, 300);
  }

  _handleBuy() {
    if (!this._canBuy()) return;
    soundManager.playButtonClick();

    this._triggerPurchaseAnimation();

    this.dispatchEvent(new CustomEvent('card-bought', {
      bubbles: true,
      composed: true
    }));
  }

  _canBuy() {
    if (!this.shop?.card) return false;
    if (this.money < this.shop.price) return false;
    if (this._isLocked()) return false;
    if (!this._hasTownHall()) return false;
    return true;
  }

  _hasTownHall() {
    return this.gameState?.specialBuildings?.isTownHallActive?.() || false;
  }

  _isLocked() {
    if (!this.shop?.tier) return false;
    const tier = this.shop.tier;
    const unlocks = this.unlocks || {};

    switch (tier) {
      case 'uncommon': return !unlocks.uncommon && this.handSize === 0;
      case 'rare': return !unlocks.rare;
      case 'epic': return !unlocks.epic;
      case 'legendary': return !unlocks.legendary;
      default: return false;
    }
  }

  _getUnlockRequirement() {
    if (!this.shop?.tier) return '';
    const tier = this.shop.tier;
    const unlocks = this.unlocks || {};

    switch (tier) {
      case 'uncommon': return 'Desbloqueado con 50 ciudadanos';
      case 'rare': return 'Desbloqueado con 200 ciudadanos';
      case 'epic': return 'Desbloqueado con 500 ciudadanos';
      case 'legendary': return 'Desbloqueado con 1000 ciudadanos';
      default: return '';
    }
  }

  render() {
    const shop = this.shop || {};
    const tier = shop.tier || 'common';
    const tierDef = TIER_DEFINITIONS[tier] || TIER_DEFINITIONS.common;
    const isLocked = this._isLocked();
    const canAfford = this.money >= shop.price;

    return html`
      <div class="shop-panel">
        <div class="shop-title">
          ${unsafeHTML(getIcon('shop'))} Tienda
        </div>

        <div class="shop-card ${this._cardState === 'purchasing' ? 'purchasing' : ''} ${this._cardState === 'flipping' ? 'flipping' : ''} ${isLocked ? 'locked' : ''} ${!canAfford && !isLocked ? 'cannot-afford' : ''}">
          <div class="card-back">
            <div class="card-back-pattern"></div>
            <span class="tier-badge tier-${tier}">${tierDef.name || tier}</span>
          </div>
        </div>

        <div class="shop-info">
          <div class="price">${unsafeHTML(getIcon('money'))} ${shop.price || 0}</div>
          <div class="price-label">Precio actual</div>
        </div>

        <button
          class="buy-button"
          @click=${this._handleBuy}
          ?disabled=${!this._canBuy()}
        >
          ${isLocked ? unsafeHTML(getIcon('lock')) + ' Bloqueado' : 'Comprar Carta'}
        </button>

        ${isLocked ? html`
          <div class="unlock-requirement">${this._getUnlockRequirement()}</div>
        ` : ''}

        <div class="hand-size">
          Cartas en mano: ${this.handSize}
        </div>
      </div>
    `;
  }
}

customElements.define('shop-panel', ShopPanel);