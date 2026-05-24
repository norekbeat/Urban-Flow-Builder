import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { ZONE_TYPES } from '../game/Terrain.js';
import { getIcon } from '../assets/GameIcons.js';
import { drawCell as drawCityCell } from '../game/CityRenderer.js';

export class TerrainCard extends LitElement {
  static properties = {
    card: { type: Object, hasChanged: () => true },
    faceDown: { type: Boolean },
    _isDragging: { type: Boolean, state: true },
    _cardRotationPulse: { type: Number, state: true }
  };

  static styles = css`
    :host {
      display: block;
    }

    .card {
      width: 120px;
      height: 120px;
      background: var(--glass-bg);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-md), var(--shadow-inner);
      cursor: grab;
      user-select: none;
      transition: transform var(--transition-normal) cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow var(--transition-normal) ease, border-color var(--transition-normal) ease;
      position: relative;
      overflow: hidden;
      backdrop-filter: blur(var(--glass-blur));
      -webkit-backdrop-filter: blur(var(--glass-blur));
    }

    .card:hover {
      transform: scale(1.06) translateY(-4px);
      border-color: var(--primary);
      box-shadow: var(--shadow-lg), 0 0 25px var(--primary-glow);
    }

    .card.dragging {
      cursor: grabbing;
      transform: scale(1.12) rotate(3deg);
      border-color: var(--primary-hover);
      box-shadow: var(--shadow-xl), 0 0 35px var(--primary-glow);
      z-index: 1000;
      position: fixed;
      pointer-events: none;
    }

    .card.rotating {
      animation: rotatePulse 0.2s ease-out;
    }

    @keyframes rotatePulse {
      0% { transform: scale(1.06); }
      50% { transform: scale(1.16); }
      100% { transform: scale(1.06); }
    }

    .card.flipping {
      animation: cardFlip 0.4s ease-in-out;
    }

    @keyframes cardFlip {
      0% { transform: scale(1) rotateY(0deg); }
      50% { transform: scale(0.9) rotateY(90deg); }
      100% { transform: scale(1) rotateY(0deg); }
    }

    .card-back {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, var(--neutral-800) 0%, var(--neutral-900) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      color: var(--primary);
    }

    .card-back-svg {
      width: 76px;
      height: 76px;
      display: block;
      animation: rotateSlow 25s linear infinite;
    }

    @keyframes rotateSlow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .card-back::after {
      content: '';
      position: absolute;
      top: 6px;
      left: 6px;
      right: 6px;
      bottom: 6px;
      border: 1px dashed var(--primary-glow);
      border-radius: var(--radius-md);
      pointer-events: none;
    }

    .card-face {
      width: 100%;
      height: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      transition: transform var(--transition-normal) cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .quadrant {
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
    }

    /* Fine dashed grid lines for architectural blueprint feel */
    .quadrant:nth-child(1) { border-right: 0.5px dashed rgba(67, 97, 238, 0.15); border-bottom: 0.5px dashed rgba(67, 97, 238, 0.15); }
    .quadrant:nth-child(2) { border-left: 0.5px dashed rgba(67, 97, 238, 0.15); border-bottom: 0.5px dashed rgba(67, 97, 238, 0.15); }
    .quadrant:nth-child(3) { border-right: 0.5px dashed rgba(67, 97, 238, 0.15); border-top: 0.5px dashed rgba(67, 97, 238, 0.15); }
    .quadrant:nth-child(4) { border-left: 0.5px dashed rgba(67, 97, 238, 0.15); border-top: 0.5px dashed rgba(67, 97, 238, 0.15); }

    .quadrant canvas {
      display: block;
      width: 100%;
      height: 100%;
      image-rendering: pixelated;
    }

    .quadrant.empty {
      background: radial-gradient(circle, var(--neutral-50) 0%, var(--neutral-200) 100%);
      opacity: 0.85;
    }

    .quadrant-emoji {
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .quadrant-emoji svg {
      width: 24px !important;
      height: 24px !important;
      color: white;
      display: block;
    }

    .quadrant-bonus {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 15px;
      height: 15px;
      background: var(--warning);
      border: 1px solid rgba(255, 255, 255, 0.4);
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      font-weight: 800;
      color: var(--text-inverse);
      box-shadow: var(--shadow-sm);
      z-index: 5;
      transition: transform var(--transition-normal) cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .card-tile {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(var(--rotation, 0deg));
    }

    .rotation-indicator {
      position: absolute;
      bottom: 6px;
      right: 6px;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      color: var(--neutral-200);
      font-size: 8px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: var(--radius-xs);
      border: 0.5px solid var(--border-color);
      z-index: 10;
    }

    .tier-badge {
      position: absolute;
      top: 6px;
      left: 6px;
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 2px 6px;
      border-radius: var(--radius-xs);
      color: var(--text-inverse);
      font-weight: 700;
      z-index: 10;
      box-shadow: var(--shadow-sm);
    }

    .tier-common { background: var(--neutral-500); }
    .tier-uncommon { background: var(--secondary); }
    .tier-rare { background: var(--info); }
    .tier-epic { background: #7C3AED; }
    .tier-legendary { background: var(--warning); }

    .card.gold {
      box-shadow: 0 4px 20px var(--warning-glow), inset 0 0 15px rgba(217, 119, 6, 0.1);
      border: 1.5px solid var(--warning);
    }

    .card.gold::before {
      content: '';
      position: absolute;
      top: 0;
      left: -150%;
      width: 50%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent);
      animation: shimmerSweep 3s cubic-bezier(0.25, 1, 0.5, 1) infinite;
      z-index: 5;
    }

    .card.silver {
      box-shadow: 0 4px 16px rgba(100, 116, 139, 0.2), inset 0 0 12px rgba(100, 116, 139, 0.08);
      border: 1.5px solid var(--neutral-400);
    }

    .card.silver::before {
      content: '';
      position: absolute;
      top: 0;
      left: -150%;
      width: 50%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
      animation: shimmerSweep 3.5s cubic-bezier(0.25, 1, 0.5, 1) infinite;
      z-index: 5;
    }

    .card.silver:hover {
      box-shadow: var(--shadow-lg), 0 0 25px rgba(148, 163, 184, 0.4);
    }

    .card.gold:hover {
      box-shadow: var(--shadow-lg), 0 0 30px var(--warning-glow);
    }

    @keyframes shimmerSweep {
      0% { left: -150%; }
      40% { left: 150%; }
      100% { left: 150%; }
    }

    .variant-badge {
      position: absolute;
      top: 6px;
      right: 6px;
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 2px 6px;
      border-radius: var(--radius-xs);
      color: var(--text-inverse);
      font-weight: 700;
      z-index: 10;
      box-shadow: var(--shadow-sm);
    }

    .variant-silver { background: linear-gradient(135deg, var(--neutral-400), var(--neutral-300)); color: var(--neutral-800); border: 0.5px solid rgba(255, 255, 255, 0.4); }
    .variant-gold { background: linear-gradient(135deg, var(--warning), #FBBF24); color: #78350F; border: 0.5px solid rgba(255, 255, 255, 0.4); }
  `;

  constructor() {
    super();
    this.faceDown = false;
    this._isDragging = false;
    this._dragOffset = { x: 0, y: 0 };
    this._boundMouseMove = this._onMouseMove.bind(this);
    this._boundMouseUp = this._onMouseUp.bind(this);
  }

  updated() {
    if (!this.card || this.faceDown) return;
    const canvases = this.shadowRoot.querySelectorAll('.quadrant-city');
    canvases.forEach((cv, i) => {
      const quad = this.card.quadrants?.[i];
      if (!quad || quad.type === 'empty') return;
      cv.width = 60; cv.height = 60;
      const ctx = cv.getContext('2d');
      // Use card id chars + index as unique seed per quadrant
      const seed = (this.card.id?.charCodeAt(0) || 1) + i * 97;
      const gx = seed & 0xffff;
      const gy = (seed >> 8) & 0xffff;
      drawCityCell(ctx, 0, 0, quad.type, gx, gy, 60);
    });
  }

  _handleClick(e) {
    if (this._isDragging) return;

    const card = this.card;
    if (card) {
      card.rotation = ((card.rotation || 0) + 90) % 360;
      this._cardRotationPulse = Date.now();
      this.dispatchEvent(new CustomEvent('card-rotate', {
        detail: { card },
        bubbles: true,
        composed: true
      }));
    }
  }

  _handleMouseDown(e) {
    if (e.button !== 0) return;

    this._isDragging = false;
    this._dragOffset = {
      x: e.offsetX,
      y: e.offsetY
    };

    document.addEventListener('mousemove', this._boundMouseMove);
    document.addEventListener('mouseup', this._boundMouseUp);
  }

  _onMouseMove(e) {
    const cardEl = this.shadowRoot.querySelector('.card');
    if (!cardEl) return;

    const dx = e.clientX - this._dragOffset.x - cardEl.offsetLeft;
    const dy = e.clientY - this._dragOffset.y - cardEl.offsetTop;

    if (!this._isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      this._isDragging = true;
      cardEl.classList.add('dragging');
      this.dispatchEvent(new CustomEvent('card-drag-start', {
        detail: { card: this.card },
        bubbles: true,
        composed: true
      }));
    }

    if (this._isDragging) {
      cardEl.style.left = (e.clientX - this._dragOffset.x) + 'px';
      cardEl.style.top = (e.clientY - this._dragOffset.y) + 'px';
    }
  }

  _onMouseUp(e) {
    if (e.button !== 0) return;
    document.removeEventListener('mousemove', this._boundMouseMove);
    document.removeEventListener('mouseup', this._boundMouseUp);

    if (this._isDragging) {
      const cardEl = this.shadowRoot.querySelector('.card');
      if (cardEl) {
        cardEl.classList.remove('dragging');
        cardEl.style.left = '';
        cardEl.style.top = '';
      }

      this.dispatchEvent(new CustomEvent('card-drag-end', {
        detail: { card: this.card },
        bubbles: true,
        composed: true
      }));
    }

    this._isDragging = false;
  }

  _renderQuadrant(quad, index) {
    if (quad.type === 'empty') {
      return html`<div class="quadrant empty"></div>`;
    }
    const rotation = this.card?.rotation || 0;
    const bonusStyle = rotation ? `transform: rotate(${-rotation}deg);` : '';
    return html`
      <div class="quadrant">
        <canvas class="quadrant-city"></canvas>
        ${quad.bonus ? html`<span class="quadrant-bonus" style="${bonusStyle}">×2</span>` : ''}
      </div>
    `;
  }

  render() {
    if (!this.card) {
      return html`<div class="card-placeholder"></div>`;
    }

    if (this.faceDown) {
      return html`
        <div class="card" @click=${this._handleClick}>
          <div class="card-back">
            <span class="tier-badge tier-${this.card.tier}">${this.card.tier}</span>
            <svg class="card-back-svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="38" stroke-width="0.8" stroke-dasharray="2,2" opacity="0.3"/>
              <circle cx="50" cy="50" r="30" stroke-width="1" opacity="0.4"/>
              <circle cx="50" cy="50" r="22" stroke-width="0.5" opacity="0.2"/>
              <line x1="50" y1="8" x2="50" y2="92" stroke-width="0.8" stroke-dasharray="3,3" opacity="0.5"/>
              <line x1="8" y1="50" x2="92" y2="50" stroke-width="0.8" stroke-dasharray="3,3" opacity="0.5"/>
              <circle cx="50" cy="50" r="3" fill="currentColor" opacity="0.8"/>
              <polygon points="50,26 53,44 47,44" fill="currentColor" opacity="0.7"/>
              <polygon points="50,74 53,56 47,56" fill="currentColor" opacity="0.5"/>
            </svg>
          </div>
        </div>
      `;
    }

    const quadrants = this.card.quadrants || [];
    const variantClass = this.card.variant ? ` ${this.card.variant}` : '';
    const isRotating = this._cardRotationPulse && (Date.now() - this._cardRotationPulse < 200);
    const rotatingClass = isRotating ? ' rotating' : '';

    return html`
      <div
        class="card${variantClass}${rotatingClass}"
        @click=${this._handleClick}
        @mousedown=${this._handleMouseDown}
      >
        <span class="tier-badge tier-${this.card.tier}">${this.card.tier}</span>
        ${this.card.variant && this.card.variant !== 'normal' ? html`
          <span class="variant-badge variant-${this.card.variant}">${this.card.variant}</span>
        ` : ''}
        <div class="card-face" style="transform: rotate(${this.card.rotation || 0}deg);">
          ${quadrants.map((quad, i) => this._renderQuadrant(quad, i))}
        </div>
        <span class="rotation-indicator">${this.card.rotation || 0}°</span>
      </div>
    `;
  }
}

customElements.define('terrain-card', TerrainCard);