import { LitElement, html, css } from 'lit';
import { SPECIAL_BUILDINGS, rotateMatrix } from '../game/SpecialBuildings.js';

const BUILDING_COLORS = {
  town_hall: '#7C3AED',
  hospital: '#EF4444',
  stadium: '#F59E0B',
  school: '#3B82F6',
  bus_station: '#10B981',
  police: '#1E40AF',
  fire_station: '#DC2626',
  monument: '#6B7280',
  university: '#8B5CF6',
  mega_park: '#22C55E',
  mega_mall: '#EC4899',
  industrial_complex: '#78716C'
};

export class SpecialBuildingCard extends LitElement {
  static properties = {
    building: { type: Object },
    _isDragging: { type: Boolean, state: true },
    _rotation: { type: Number, state: true }
  };

  static styles = css`
    :host {
      display: block;
    }

    .card {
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
      font-family: var(--font-sans);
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

    .card-header {
      padding: 10px 12px 8px 12px;
      background: linear-gradient(135deg, var(--building-color, var(--neutral-500)) 0%, var(--building-color-dark, var(--neutral-700)) 100%);
      color: var(--text-inverse);
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .building-name {
      font-size: var(--font-size-sm);
      font-weight: 700;
      margin-bottom: 2px;
      letter-spacing: 0.5px;
    }

    .building-type {
      font-size: var(--font-size-xs);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      opacity: 0.85;
    }

    .card-body {
      padding: 12px;
    }

    .matrix-preview {
      display: grid;
      gap: 4px;
      margin-bottom: 8px;
    }

    .matrix-cell {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-xs);
      background: var(--building-color, var(--neutral-500));
      opacity: 0.95;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.2);
      border: 0.5px solid rgba(255, 255, 255, 0.15);
    }

    .matrix-cell.empty {
      background: rgba(100, 116, 139, 0.08);
      border: 0.5px dashed var(--border-color);
      opacity: 0.5;
      box-shadow: none;
    }

    .card-stats {
      display: flex;
      gap: 10px;
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      font-weight: 600;
      margin-top: 4px;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 3px;
    }

    .stat-happiness {
      color: var(--warning);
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

    .hint {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      text-align: center;
      margin-top: 4px;
      opacity: 0.8;
    }
  `;

  constructor() {
    super();
    this.building = null;
    this._isDragging = false;
    this._rotation = 0;
    this._dragOffset = { x: 0, y: 0 };
    this._boundMouseMove = this._onMouseMove.bind(this);
    this._boundMouseUp = this._onMouseUp.bind(this);
  }

  updated(changedProperties) {
    if (changedProperties.has('building') && this.building) {
      this._rotation = this.building.rotation || 0;
      const color = BUILDING_COLORS[this.building.id] || '#6B7280';
      const darkerColor = this._darkenColor(color, 20);
      this.style.setProperty('--building-color', color);
      this.style.setProperty('--building-color-dark', darkerColor);
    }
  }

  _darkenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
  }

  _handleClick(e) {
    if (this._isDragging) return;
    this._rotation = (this._rotation + 90) % 360;
    this.dispatchEvent(new CustomEvent('special-building-rotate', {
      detail: { building: this.building, rotation: this._rotation },
      bubbles: true,
      composed: true
    }));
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
      this.dispatchEvent(new CustomEvent('special-building-drag-start', {
        detail: { building: this.building },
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

      this.dispatchEvent(new CustomEvent('special-building-drag-end', {
        detail: { building: this.building },
        bubbles: true,
        composed: true
      }));
    }

    this._isDragging = false;
  }

  _getRotatedMatrix() {
    const rawMatrix = this.building?.matrix || SPECIAL_BUILDINGS[this.building?.id]?.matrix || [[1]];
    return rotateMatrix(rawMatrix, this._rotation);
  }

  render() {
    if (!this.building) {
      return html`<div class="card-placeholder"></div>`;
    }

    const def = SPECIAL_BUILDINGS[this.building.id] || this.building;
    const matrix = this._getRotatedMatrix();
    const rows = matrix.length;
    const cols = matrix[0].length;

    const cardWidth = Math.max(120, cols * 40 + 20);
    const cardHeight = 60 + rows * 40;

    return html`
      <div
        class="card"
        @click=${this._handleClick}
        @mousedown=${this._handleMouseDown}
        style="width: ${cardWidth}px;"
      >
        <div class="card-header">
          <div class="building-name">${def.name}</div>
          <div class="building-type">${def.type}</div>
        </div>
        <div class="card-body">
          <div class="matrix-preview" style="grid-template-columns: repeat(${cols}, 32px);">
            ${matrix.flat().map(cell => html`
              <div class="matrix-cell ${cell ? '' : 'empty'}"></div>
            `)}
          </div>
          <div class="card-stats">
            <span class="stat stat-happiness">+${def.effects?.happiness || 0} 🏙</span>
            ${def.maintenance > 0 ? html`
              <span class="stat">$${def.maintenance}/ciclo</span>
            ` : ''}
          </div>
          <div class="hint">Click para rotar</div>
        </div>
        <span class="rotation-indicator">${this._rotation}°</span>
      </div>
    `;
  }
}

customElements.define('special-building-card', SpecialBuildingCard);