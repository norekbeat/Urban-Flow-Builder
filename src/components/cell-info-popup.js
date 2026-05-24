import { LitElement, html, css } from 'lit';
import { ZONE_TYPES } from '../game/Terrain.js';
import { gameState } from '../game/GameState.js';

export class CellInfoPopup extends LitElement {
  static properties = {
    cell: { type: Object },
    visible: { type: Boolean }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1500;
      display: none;
      align-items: center;
      justify-content: center;
    }

    :host([visible]) {
      display: flex;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
    }

    .modal {
      position: relative;
      background: #FFFFFF;
      border-radius: 16px;
      padding: 24px;
      width: 320px;
      max-width: 90vw;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #E9ECEF;
    }

    .zone-badge {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .zone-color {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .zone-color svg {
      width: 24px;
      height: 24px;
      fill: white;
    }

    .zone-label {
      font-size: 18px;
      font-weight: 700;
      color: #181C1E;
    }

    .zone-type {
      font-size: 12px;
      color: #6C757D;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .close-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: #F1F4F7;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s ease;
    }

    .close-btn:hover {
      background: #E5E8EB;
    }

    .close-btn svg {
      width: 18px;
      height: 18px;
      fill: #6C757D;
    }

    .content {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #F7FAFD;
      border-radius: 10px;
    }

    .row-label {
      font-size: 13px;
      color: #6C757D;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .row-label svg {
      width: 16px;
      height: 16px;
      fill: #6C757D;
    }

    .row-value {
      font-size: 15px;
      font-weight: 600;
      color: #181C1E;
    }

    .row-value.positive {
      color: #10B981;
    }

    .row-value.negative {
      color: #E63946;
    }

    .warning-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      background: linear-gradient(135deg, #E63946 0%, #D62839 100%);
      border-radius: 10px;
      color: white;
      font-size: 13px;
      font-weight: 600;
    }

    .warning-banner svg {
      width: 20px;
      height: 20px;
      fill: white;
    }

    .evolution-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
      border-radius: 10px;
      color: white;
      font-size: 13px;
      font-weight: 600;
    }

    .evolution-badge svg {
      width: 16px;
      height: 16px;
      fill: white;
    }

    .stat-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .stat-box {
      padding: 12px 14px;
      background: #F7FAFD;
      border-radius: 10px;
      text-align: center;
    }

    .stat-box-value {
      font-size: 20px;
      font-weight: 700;
      color: #181C1E;
    }

    .stat-box-label {
      font-size: 11px;
      color: #6C757D;
      text-transform: uppercase;
      margin-top: 4px;
    }

    .empty-message {
      text-align: center;
      padding: 20px;
      color: #6C757D;
      font-size: 14px;
    }

    .repair-btn {
      width: 100%;
      padding: 10px 16px;
      background: linear-gradient(135deg, #10B981 0%, #059669 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .repair-btn:hover { opacity: 0.88; }
    .repair-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .breakdown-title {
      font-size: 11px;
      font-weight: 700;
      color: #6C757D;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 8px;
      margin-bottom: 4px;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 12px;
    }

    .breakdown-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5px;
      color: #475569;
    }

    .breakdown-row.total {
      border-top: 1px solid #E2E8F0;
      padding-top: 8px;
      margin-top: 4px;
      font-weight: 700;
      color: #0F172A;
      font-size: 14px;
    }

    .badge-green {
      background: rgba(16, 185, 129, 0.1);
      color: #059669;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .badge-gold {
      background: rgba(245, 158, 11, 0.1);
      color: #D97706;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
    }
  `;

  _onClose() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  _renderRepairButton() {
    const repairLevel = gameState?.upgrades?.repairDept || 0;
    const repairCost = 50;
    const canRepair = repairLevel > 0 && (gameState?.resources?.money || 0) >= repairCost;

    if (repairLevel === 0) {
      return html`
        <div class="row" style="background:#FFF3CD; border-radius:10px; padding:10px 14px;">
          <span style="font-size:12px; color:#856404;">🔒 Mejora "Depto. de Obras" para reparar</span>
        </div>
      `;
    }

    return html`
      <button
        class="repair-btn"
        ?disabled=${!canRepair}
        @click=${() => {
          if (this.cell && canRepair) {
            this.dispatchEvent(new CustomEvent('repair-cell', {
              bubbles: true, composed: true,
              detail: { gridX: this.cell.gridX, gridY: this.cell.gridY }
            }));
            this._onClose();
          }
        }}
      >
        🔧 Reparar Zona ($${repairCost})
      </button>
    `;
  }

  _getIcon(name) {
    const icons = {
      citizens: html`<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
      workers: html`<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
      pollution: html`<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v-2h-2v2zm0-4h2V7h-2v6z"/></svg>`,
      happiness: html`<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>`,
      tax: html`<svg viewBox="0 0 24 24"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>`,
      evolution: html`<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l4.59-4.58L18 11l-6 6z"/></svg>`,
      warning: html`<svg viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`,
      close: html`<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
      jobs: html`<svg viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>`,
      check: html`<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`
    };
    return icons[name] || '';
  }

  _formatNumber(num) {
    if (num == null) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toFixed(num % 1 === 0 ? 0 : 2);
  }

  _renderBreakdown() {
    const isResidential = this.cell.type === 'residential';
    const isWorkplace = this.cell.type === 'commerce' || this.cell.type === 'industry';
    const isPark = this.cell.type === 'park';
    const zone = ZONE_TYPES[this.cell.type] || ZONE_TYPES.empty;

    if (isPark) {
      const baseHappiness = zone.happinessContribution || 0;
      const localPoll = this.cell.localPollution || 0;
      const penaltyPercent = Math.round(localPoll * 5);
      const isShielded = this.cell.isProtectedByPark;

      return html`
        <div class="breakdown-title">Desglose de Felicidad</div>
        <div class="breakdown-list">
          <div class="breakdown-row">
            <span>Felicidad Base</span>
            <span style="font-weight:600; color:#10B981;">+${baseHappiness}</span>
          </div>
          
          <div class="breakdown-row">
            <span>Escudo Oasis Verde</span>
            <span>
              ${isShielded 
                ? html`<span class="badge-green">🛡️ Activo (Inmune)</span>` 
                : html`<span style="color:#6C757D; font-size:11px;">Inactivo</span>`}
            </span>
          </div>

          ${localPoll > 0 && !isShielded ? html`
            <div class="breakdown-row">
              <span>Penalización por Polución</span>
              <span style="color:#E63946; font-weight:600;">-${penaltyPercent}% (${localPoll.toFixed(1)} pts)</span>
            </div>
          ` : ''}

          <div class="breakdown-row total">
            <span>Felicidad Final</span>
            <span style="color:#10B981;">+${(this.cell.localHappiness || 0).toFixed(1)}</span>
          </div>
        </div>
      `;
    }

    if (isResidential) {
      const baseTax = zone.taxContribution || 0;
      const variantName = this.cell.variant === 'gold' ? 'Oro' : (this.cell.variant === 'silver' ? 'Plata' : 'Normal');
      const variantBonusPercent = Math.round((this.cell.variantBonus || 0) * 100);
      const hasVariant = this.cell.variant !== 'normal';
      
      const adjBonusVal = this.cell.adjacencyBonus || 0;
      const adjMultVal = this.cell.adjacencyMultiplier || 1.0;
      const adjPercent = Math.round(adjBonusVal * adjMultVal * 100);
      const adjCount = this.cell.connectedCount || 0;

      const demandVal = this.cell.demandMult || 1.0;
      const localPoll = this.cell.localPollution || 0;
      const penaltyPercent = Math.round(localPoll * 5);
      const isShielded = this.cell.isProtectedByPark;
      const bonusMult = this.cell.bonusMult || 1;

      return html`
        <div class="breakdown-title">Desglose de Recaudación</div>
        <div class="breakdown-list">
          <div class="breakdown-row">
            <span>Impuesto Base</span>
            <span>$${baseTax.toFixed(2)}</span>
          </div>

          ${bonusMult > 1 ? html`
            <div class="breakdown-row">
              <span>Cuadrante Especial</span>
              <span style="font-weight:600; color:#8B5CF6;">x${bonusMult} (Doble)</span>
            </div>
          ` : ''}

          ${hasVariant ? html`
            <div class="breakdown-row">
              <span>Variante de Carta</span>
              <span class="badge-gold">${variantName} (+${variantBonusPercent}%)</span>
            </div>
          ` : ''}

          ${adjCount > 0 ? html`
            <div class="breakdown-row">
              <span>Vecindario (${adjCount} celdas)</span>
              <span style="color:#10B981; font-weight:600;">+${adjPercent}%</span>
            </div>
          ` : ''}

          <div class="breakdown-row">
            <span>Demanda RCI</span>
            <span style="font-weight:600;">x${demandVal.toFixed(2)}</span>
          </div>

          <div class="breakdown-row">
            <span>Escudo Oasis Verde</span>
            <span>
              ${isShielded 
                ? html`<span class="badge-green">🛡️ Activo (Inmune)</span>` 
                : html`<span style="color:#6C757D; font-size:11px;">Inactivo</span>`}
            </span>
          </div>

          ${localPoll > 0 && !isShielded ? html`
            <div class="breakdown-row">
              <span>Penalización por Polución</span>
              <span style="color:#E63946; font-weight:600;">-${penaltyPercent}% (${localPoll.toFixed(1)} pts)</span>
            </div>
          ` : ''}

          ${this.cell.isCorrupted ? html`
            <div class="breakdown-row">
              <span>Zona Corrupta</span>
              <span style="color:#E63946; font-weight:600;">-50% (Corrupción)</span>
            </div>
          ` : ''}

          <div class="breakdown-row total">
            <span>Impuesto Total</span>
            <span style="color:#10B981;">+$${(this.cell.netIncome || 0).toFixed(2)}</span>
          </div>
        </div>
      `;
    }

    if (isWorkplace) {
      const baseTax = zone.taxContribution || 0;
      const variantName = this.cell.variant === 'gold' ? 'Oro' : (this.cell.variant === 'silver' ? 'Plata' : 'Normal');
      const variantBonusPercent = Math.round((this.cell.variantBonus || 0) * 100);
      const hasVariant = this.cell.variant !== 'normal';
      
      const adjBonusVal = this.cell.adjacencyBonus || 0;
      const adjMultVal = this.cell.adjacencyMultiplier || 1.0;
      const adjPercent = Math.round(adjBonusVal * adjMultVal * 100);
      const adjCount = this.cell.connectedCount || 0;

      const demandVal = this.cell.demandMult || 1.0;
      const bonusMult = this.cell.bonusMult || 1;
      const occupancyPercent = Math.round((this.cell.occupancyRate || 0) * 100);
      const workers = this.cell.workers || 0;
      const jobs = this.cell.jobs || 4;

      const isCommerce = this.cell.type === 'commerce';
      const custMult = this.cell.customerMult || 1.0;

      return html`
        <div class="breakdown-title">Desglose de Recaudación</div>
        <div class="breakdown-list">
          <div class="breakdown-row">
            <span>Impuesto Base</span>
            <span>$${baseTax.toFixed(2)}</span>
          </div>

          ${bonusMult > 1 ? html`
            <div class="breakdown-row">
              <span>Cuadrante Especial</span>
              <span style="font-weight:600; color:#8B5CF6;">x${bonusMult} (Doble)</span>
            </div>
          ` : ''}

          ${hasVariant ? html`
            <div class="breakdown-row">
              <span>Variante de Carta</span>
              <span class="badge-gold">${variantName} (+${variantBonusPercent}%)</span>
            </div>
          ` : ''}

          <div class="breakdown-row">
            <span>Empleo (${workers}/${jobs} puestos)</span>
            <span style="${occupancyPercent < 100 ? 'color:#E63946;' : ''} font-weight:600;">${occupancyPercent}%</span>
          </div>

          ${isCommerce ? html`
            <div class="breakdown-row">
              <span>Clientes Locales</span>
              <span style="${custMult < 1.0 ? 'color:#E63946;' : ''} font-weight:600;">x${custMult.toFixed(2)}</span>
            </div>
          ` : ''}

          ${adjCount > 0 ? html`
            <div class="breakdown-row">
              <span>Vecindario (${adjCount} celdas)</span>
              <span style="color:#10B981; font-weight:600;">+${adjPercent}%</span>
            </div>
          ` : ''}

          <div class="breakdown-row">
            <span>Demanda RCI</span>
            <span style="font-weight:600;">x${demandVal.toFixed(2)}</span>
          </div>

          ${this.cell.isCorrupted ? html`
            <div class="breakdown-row">
              <span>Zona Corrupta</span>
              <span style="color:#E63946; font-weight:600;">-50% (Corrupción)</span>
            </div>
          ` : ''}

          <div class="breakdown-row total">
            <span>Impuesto Total</span>
            <span style="color:#10B981;">+$${(this.cell.netIncome || 0).toFixed(2)}</span>
          </div>
        </div>
      `;
    }

    return html``;
  }

  render() {
    if (!this.cell) {
      return html`
        <div class="backdrop" @click=${this._onClose}></div>
        <div class="modal">
          <div class="empty-message">Selecciona una celda para ver su información</div>
        </div>
      `;
    }

    const zone = ZONE_TYPES[this.cell.type] || ZONE_TYPES.empty;
    const isResidential = this.cell.type === 'residential';
    const isWorkplace = this.cell.type === 'commerce' || this.cell.type === 'industry';
    const isPark = this.cell.type === 'park';

    return html`
      <div class="backdrop" @click=${this._onClose}></div>
      <div class="modal">
        <div class="header">
          <div class="zone-badge">
            <div class="zone-color" style="background-color: ${zone.color}">
              ${this._getZoneIcon(this.cell.type)}
            </div>
            <div>
              <div class="zone-label">${zone.label}</div>
              <div class="zone-type">${this.cell.type}</div>
            </div>
          </div>
          <button class="close-btn" @click=${this._onClose}>
            ${this._getIcon('close')}
          </button>
        </div>

        <div class="content">
          ${this.cell.isCorrupted ? html`
            <div class="warning-banner">
              ${this._getIcon('warning')}
              Zona Corrupta — ingresos -50%
            </div>
            ${this._renderRepairButton()}
          ` : ''}

          ${this.cell.evolutionLevel > 0 ? html`
            <div class="evolution-badge">
              ${this._getIcon('evolution')}
              Nivel de Evolución: ${this.cell.evolutionLevel}
            </div>
          ` : ''}

          ${isResidential ? html`
            <div class="stat-grid">
              <div class="stat-box">
                <div class="stat-box-value">${this.cell.citizens || 0}</div>
                <div class="stat-box-label">Ciudadanos</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-value">${this.cell.capacity || 0}</div>
                <div class="stat-box-label">Capacidad</div>
              </div>
            </div>
          ` : ''}

          ${isWorkplace ? html`
            <div class="stat-grid">
              <div class="stat-box">
                <div class="stat-box-value">${this.cell.workers || 0}</div>
                <div class="stat-box-label">Trabajadores</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-value">${this.cell.jobs || 0}</div>
                <div class="stat-box-label">Empleos</div>
              </div>
            </div>
          ` : ''}

          ${this._renderBreakdown()}
        </div>
      </div>
    `;
  }

  _getZoneIcon(type) {
    const icons = {
      residential: html`<svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`,
      park: html`<svg viewBox="0 0 24 24"><path d="M17 12h2L12 2 5 12h2l-3 8h6v-4h4v4h6l-3-8z"/></svg>`,
      commerce: html`<svg viewBox="0 0 24 24"><path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/></svg>`,
      industry: html`<svg viewBox="0 0 24 24"><path d="M22 22H2V10l7-3v2l5-2v3l7-3v15z"/></svg>`,
      empty: html`<svg viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>`
    };
    return icons[type] || icons.empty;
  }
}

customElements.define('cell-info-popup', CellInfoPopup);
