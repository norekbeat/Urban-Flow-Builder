import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class AnimatedNumber extends LitElement {
  static properties = {
    value: { type: Number },
    _displayValue: { type: Number, state: true },
    _bouncing: { type: Boolean, state: true }
  };

  static styles = css`
    :host {
      display: inline-block;
    }

    .value {
      font-weight: inherit;
      color: inherit;
      transition: transform 0.15s ease;
    }

    .value.bounce {
      animation: bounce 0.3s ease;
    }

    @keyframes bounce {
      0% { transform: scale(1); }
      50% { transform: scale(1.15); }
      100% { transform: scale(1); }
    }
  `;

  constructor() {
    super();
    this.value = 0;
    this._displayValue = 0;
    this._bouncing = false;
    this._animationFrame = null;
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      const oldValue = changedProperties.get('value') ?? 0;
      const newValue = this.value;

      if (Math.abs(newValue - oldValue) > 50) {
        this._bouncing = true;
        setTimeout(() => { this._bouncing = false; }, 300);
      }

      this._animateValue(oldValue, newValue);
    }
  }

  _animateValue(from, to) {
    if (this._animationFrame) {
      cancelAnimationFrame(this._animationFrame);
    }

    const duration = 300;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOut = 1 - Math.pow(1 - progress, 3);
      this._displayValue = from + (to - from) * easeOut;

      if (progress < 1) {
        this._animationFrame = requestAnimationFrame(animate);
      } else {
        this._displayValue = to;
      }
    };

    this._animationFrame = requestAnimationFrame(animate);
  }

  _formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  }

  render() {
    return html`
      <span class="value ${this._bouncing ? 'bounce' : ''}">
        ${this._formatNumber(this._displayValue)}
      </span>
    `;
  }
}

customElements.define('animated-number', AnimatedNumber);

export class ResourceBar extends LitElement {
  static properties = {
    resources: { type: Object, hasChanged: () => true },
    rates: { type: Object, hasChanged: () => true },
    citizens: { type: Number },
    employed: { type: Number },
    unemployed: { type: Number },
    pollution: { type: Number },
    demand: { type: Object, hasChanged: () => true },
    totalCapacity: { type: Number },
    totalJobs: { type: Object },
    prestigeMultiplier: { type: Number },
    timeScale: { type: Number },
    calendar: { type: Object, hasChanged: () => true },
    maintenance: { type: Number }
  };

  static styles = css`
    :host {
      display: block;
      width: 100%;
      z-index: 900;
    }

    .resource-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--spacing-sm, 12px);
      padding: 6px var(--spacing-md, 16px);
      background: var(--glass-bg);
      backdrop-filter: blur(var(--glass-blur));
      -webkit-backdrop-filter: blur(var(--glass-blur));
      border-bottom: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
      font-family: var(--font-sans);
      min-height: 52px;
      transition: all var(--transition-normal);
      flex-wrap: wrap;
    }

    /* Group container */
    .hud-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Core Pill Styling */
    .hud-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 10px;
      border-radius: var(--radius-md);
      transition: all var(--transition-fast) cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid var(--border-color);
      background: rgba(248, 250, 252, 0.6);
      user-select: none;
    }

    .hud-pill:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      background: var(--bg-card);
      border-color: var(--border-color-hover);
    }

    /* Theme-specific Pill Accents */
    .hud-pill.economy {
      background: var(--secondary-light);
      border-color: rgba(16, 185, 129, 0.15);
    }
    .hud-pill.economy:hover {
      background: rgba(16, 185, 129, 0.08);
      border-color: var(--secondary);
    }
    .hud-pill.economy .icon-wrapper {
      color: var(--secondary);
      background: rgba(16, 185, 129, 0.1);
    }

    .hud-pill.population {
      background: var(--info-light);
      border-color: rgba(59, 130, 246, 0.15);
    }
    .hud-pill.population:hover {
      background: rgba(59, 130, 246, 0.08);
      border-color: var(--info);
    }
    .hud-pill.population .icon-wrapper {
      color: var(--info);
      background: rgba(59, 130, 246, 0.1);
    }

    .hud-pill.happiness {
      background: var(--warning-light);
      border-color: rgba(245, 158, 11, 0.15);
    }
    .hud-pill.happiness:hover {
      background: rgba(245, 158, 11, 0.08);
      border-color: var(--warning);
    }
    .hud-pill.happiness .icon-wrapper {
      color: var(--warning);
      background: rgba(245, 158, 11, 0.1);
    }

    .hud-pill.employment {
      background: var(--primary-light);
      border-color: rgba(67, 97, 238, 0.15);
    }
    .hud-pill.employment:hover {
      background: rgba(67, 97, 238, 0.08);
      border-color: var(--primary);
    }
    .hud-pill.employment .icon-wrapper {
      color: var(--primary);
      background: rgba(67, 97, 238, 0.1);
    }

    .hud-pill.pollution {
      background: var(--neutral-100);
      border-color: var(--neutral-200);
    }
    .hud-pill.pollution:hover {
      background: var(--neutral-200);
      border-color: var(--neutral-300);
    }
    .hud-pill.pollution .icon-wrapper {
      color: var(--neutral-600);
      background: var(--neutral-200);
    }

    /* Icon Wrappers inside Pills */
    .icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border-radius: var(--radius-sm);
      flex-shrink: 0;
      transition: transform var(--transition-fast) ease;
    }

    .hud-pill:hover .icon-wrapper {
      transform: scale(1.05);
    }

    .icon-wrapper svg {
      width: 14px;
      height: 14px;
    }

    /* Text & Content Elements inside Pills */
    .pill-content {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .pill-label {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      line-height: 1;
      margin-bottom: 1px;
    }

    .pill-value-group {
      display: flex;
      align-items: baseline;
      gap: 4px;
      line-height: 1.1;
    }

    .pill-main-value {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-main);
    }

    .pill-sub-value {
      font-size: 10px;
      color: var(--text-muted);
      font-weight: 500;
    }

    .pill-rate {
      font-size: 10px;
      font-weight: 600;
      padding: 1px 4px;
      border-radius: var(--radius-xs);
    }
    .pill-rate.positive {
      color: var(--secondary);
      background: rgba(16, 185, 129, 0.08);
    }
    .pill-rate.negative {
      color: var(--danger);
      background: rgba(239, 68, 68, 0.08);
    }

    /* Separators */
    .vertical-divider {
      width: 1px;
      height: 28px;
      background: var(--border-color);
      margin: 0 2px;
    }

    /* Demand panel styling */
    .demand-panel {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 12px;
      border-radius: var(--radius-md);
      background: rgba(241, 245, 249, 0.4);
      border: 1px solid var(--border-color);
    }

    .demand-panel-title {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      writing-mode: vertical-lr;
      transform: rotate(180deg);
      border-left: 1px solid var(--border-color);
      padding-left: 4px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .demand-columns {
      display: flex;
      gap: 10px;
    }

    .demand-bar-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      position: relative;
    }

    .demand-bar-label {
      font-size: 9px;
      font-weight: 800;
      color: var(--neutral-600);
      background: var(--neutral-100);
      width: 12px;
      height: 12px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--border-color);
      margin-bottom: 1px;
    }

    .demand-bar-label.residential { color: #EA580C; background: rgba(254, 243, 199, 0.8); border-color: rgba(251, 191, 36, 0.5); }
    .demand-bar-label.commerce { color: #2563EB; background: rgba(219, 234, 254, 0.8); border-color: rgba(96, 165, 250, 0.5); }
    .demand-bar-label.industry { color: var(--neutral-700); background: var(--neutral-100); border-color: var(--border-color); }

    .demand-track {
      width: 45px;
      height: 5px;
      background: var(--neutral-200);
      border-radius: var(--radius-xs);
      overflow: hidden;
      position: relative;
      border: 1px solid rgba(203, 213, 225, 0.3);
    }

    /* Zero indicator line in the middle */
    .demand-track::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 1px;
      background: rgba(148, 163, 184, 0.5);
      z-index: 1;
    }

    .demand-fill {
      height: 100%;
      position: absolute;
      transition: all var(--transition-normal) cubic-bezier(0.4, 0, 0.2, 1);
    }

    .demand-fill.residential { background: #F97316; }
    .demand-fill.commerce { background: var(--info); }
    .demand-fill.industry { background: var(--neutral-500); }
    .demand-fill.negative { background: var(--danger); }

    .demand-bar-val {
      font-size: 8px;
      font-weight: 600;
      color: var(--text-muted);
      margin-top: 1px;
    }

    /* Actions and System Area */
    .system-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .prestige-badge {
      background: linear-gradient(135deg, var(--warning) 0%, var(--warning-hover) 100%);
      color: var(--text-inverse);
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      font-weight: 700;
      font-size: 10px;
      box-shadow: 0 2px 6px rgba(217, 119, 6, 0.2);
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .prestige-badge svg {
      width: 12px;
      height: 12px;
    }

    .system-btn {
      background: var(--neutral-100);
      border: 1px solid var(--border-color);
      cursor: pointer;
      color: var(--neutral-600);
      width: 32px;
      height: 32px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }

    .system-btn svg {
      width: 16px;
      height: 16px;
      transition: transform var(--transition-fast) ease;
    }

    .system-btn:hover {
      background: var(--bg-card);
      color: var(--text-main);
      border-color: var(--border-color-hover);
      box-shadow: var(--shadow-sm);
    }

    .system-btn:hover svg {
      transform: rotate(15deg);
    }

    /* Speed Control Styles */
    .time-controls {
      display: flex;
      align-items: center;
      background: rgba(241, 245, 249, 0.6);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 2px;
      gap: 2px;
      height: 32px;
      box-sizing: border-box;
    }

    .time-btn {
      background: transparent;
      border: none;
      color: var(--neutral-600);
      cursor: pointer;
      width: 26px;
      height: 26px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
      padding: 0;
    }

    .time-btn svg {
      width: 14px;
      height: 14px;
      transition: transform var(--transition-fast) ease;
    }

    .time-btn:hover {
      background: rgba(67, 97, 238, 0.08);
      color: var(--primary);
    }

    .time-btn:hover svg {
      transform: scale(1.1);
    }

    .time-btn.active {
      background: var(--primary);
      color: var(--text-inverse);
      box-shadow: 0 2px 6px rgba(67, 97, 238, 0.3);
    }

    .hud-pill.calendar {
      background: var(--info-light);
      border-color: rgba(59, 130, 246, 0.15);
    }
    
    .hud-pill.calendar:hover {
      background: rgba(59, 130, 246, 0.08);
      border-color: var(--info);
    }

    .hud-pill.calendar .icon-wrapper {
      color: var(--info);
      background: rgba(59, 130, 246, 0.1);
    }
  `;

  constructor() {
    super();
    this.prestigeMultiplier = 1;
    this.timeScale = 1;
    this.calendar = { day: 1, month: 1, year: 1 };
    this.maintenance = 0;
  }

  _openSettings() {
    this.dispatchEvent(new CustomEvent('open-settings', { bubbles: true, composed: true }));
  }

  _openSynergyGuide() {
    this.dispatchEvent(new CustomEvent('open-synergy-guide', { bubbles: true, composed: true }));
  }

  _formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  }

  _renderDemandBar(type, value) {
    const isNegative = value < 0;
    const displayValue = Math.abs(value);
    const widthPercentage = Math.min(50, displayValue * 2);

    const barStyle = isNegative
      ? `left: ${50 - widthPercentage}%; width: ${widthPercentage}%;`
      : `left: 50%; width: ${widthPercentage}%;`;

    return html`
      <div class="demand-bar-container" title="Demanda ${type}: ${value > 0 ? '+' : ''}${value.toFixed(2)}">
        <span class="demand-bar-label ${type}">${type.charAt(0).toUpperCase()}</span>
        <div class="demand-track">
          <div class="demand-fill ${type} ${isNegative ? 'negative' : ''}" style="${barStyle}"></div>
        </div>
        <span class="demand-bar-val">${value > 0 ? '+' : ''}${Math.round(value)}</span>
      </div>
    `;
  }

  _renderEconomyPill(money, moneyPerSec) {
    const monthlyMultiplier = 6;
    const monthlyIncome = moneyPerSec * 60;
    const monthlyMaintenance = (this.maintenance || 0) * monthlyMultiplier;
    const monthlyNet = monthlyIncome - monthlyMaintenance;

    const tooltipText = `Presupuesto Mensual:\n• Ingresos: +$${monthlyIncome.toFixed(2)}\n• Gastos Edificios: -$${monthlyMaintenance.toFixed(2)}\n• Neto: $${monthlyNet >= 0 ? '+' : ''}${monthlyNet.toFixed(2)}`;

    return html`
      <div class="hud-pill economy" title="${tooltipText}">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('money'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Tesoro</span>
          <div class="pill-value-group">
            <animated-number class="pill-main-value" .value=${money}></animated-number>
            <span class="pill-rate ${moneyPerSec >= 0 ? 'positive' : 'negative'}">
              ${moneyPerSec >= 0 ? '▲' : '▼'} $${Math.abs(moneyPerSec).toFixed(1)}/s
            </span>
          </div>
        </div>
      </div>
    `;
  }

  _renderPopulationPill(popPerSec) {
    const capacity = this.totalCapacity || 0;
    const citizens = this.citizens || 0;
    
    return html`
      <div class="hud-pill population" title="Población actual / Capacidad de viviendas">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('citizens'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Población</span>
          <div class="pill-value-group">
            <span class="pill-main-value">${citizens}</span>
            <span class="pill-sub-value">/ ${this._formatNumber(capacity)}</span>
            ${popPerSec !== 0 ? html`
              <span class="pill-rate ${popPerSec >= 0 ? 'positive' : 'negative'}" style="margin-left: 2px;">
                ${popPerSec > 0 ? '▲' : '▼'} ${Math.abs(popPerSec).toFixed(2)}/s
              </span>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  _renderHappinessPill(happiness) {
    let happinessStatus = 'Neutro';
    if (happiness > 70) happinessStatus = 'Excelente';
    else if (happiness > 40) happinessStatus = 'Bueno';
    else if (happiness < 20) happinessStatus = 'Crítico';
    
    return html`
      <div class="hud-pill happiness" title="Felicidad ciudadana: ${happinessStatus} (${Math.floor(happiness)}%)">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('happiness'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Felicidad</span>
          <div class="pill-value-group">
            <span class="pill-main-value">${Math.floor(happiness)}%</span>
            <span class="pill-sub-value">${happinessStatus}</span>
          </div>
        </div>
      </div>
    `;
  }

  _renderEmploymentPill() {
    const rate = this.citizens > 0 ? Math.round((this.employed / this.citizens) * 100) : 0;
    const totalJobsCount = this.totalJobs?.total || 0;
    
    return html`
      <div class="hud-pill employment" title="Empleo: ${this.employed} ciudadanos trabajando. Puestos disponibles: ${totalJobsCount}.">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('tools'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Empleo</span>
          <div class="pill-value-group">
            <span class="pill-main-value">${rate}%</span>
            <span class="pill-sub-value">(${this.employed}/${totalJobsCount})</span>
          </div>
        </div>
      </div>
    `;
  }

  _renderPollutionPill(pollution) {
    let pollutionStatus = 'Limpio';
    if (pollution > 80) pollutionStatus = 'Peligroso';
    else if (pollution > 50) pollutionStatus = 'Alto';
    else if (pollution > 20) pollutionStatus = 'Moderado';

    return html`
      <div class="hud-pill pollution" title="Contaminación de la ciudad: ${pollutionStatus} (${Math.floor(pollution)})">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('industry'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Polución</span>
          <div class="pill-value-group">
            <span class="pill-main-value">${Math.floor(pollution)}</span>
            <span class="pill-sub-value">${pollutionStatus}</span>
          </div>
        </div>
      </div>
    `;
  }

  _renderCalendarPill() {
    const cal = this.calendar || { day: 1, month: 1, year: 1 };
    return html`
      <div class="hud-pill calendar" title="Calendario municipal">
        <div class="icon-wrapper">
          ${unsafeHTML(getIcon('calendar'))}
        </div>
        <div class="pill-content">
          <span class="pill-label">Fecha</span>
          <div class="pill-value-group">
            <span class="pill-main-value">Día ${cal.day}, Mes ${cal.month}</span>
            <span class="pill-sub-value">Año ${cal.year}</span>
          </div>
        </div>
      </div>
    `;
  }

  _renderTimeControls() {
    const scale = this.timeScale !== undefined ? this.timeScale : 1;
    return html`
      <div class="time-controls" title="Controles de velocidad del tiempo">
        <button 
          class="time-btn ${scale === 0 ? 'active' : ''}" 
          @click=${() => this._changeTimeScale(0)} 
          title="Pausar simulación (||)"
        >
          ${unsafeHTML(getIcon('pause'))}
        </button>
        <button 
          class="time-btn ${scale === 1 ? 'active' : ''}" 
          @click=${() => this._changeTimeScale(1)} 
          title="Velocidad normal (1x)"
        >
          ${unsafeHTML(getIcon('play'))}
        </button>
        <button 
          class="time-btn ${scale === 2 ? 'active' : ''}" 
          @click=${() => this._changeTimeScale(2)} 
          title="Velocidad rápida (2x)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="3 19 12 12 3 5 3 19"/>
            <polygon points="13 19 22 12 13 5 13 19"/>
          </svg>
        </button>
        <button 
          class="time-btn ${scale === 3 ? 'active' : ''}" 
          @click=${() => this._changeTimeScale(3)} 
          title="Velocidad súper rápida (3x)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="2 19 9 12 2 5 2 19"/>
            <polygon points="9 19 16 12 9 5 9 19"/>
            <polygon points="16 19 23 12 16 5 16 19"/>
          </svg>
        </button>
      </div>
    `;
  }

  _changeTimeScale(newScale) {
    this.dispatchEvent(new CustomEvent('timescale-changed', {
      detail: { timeScale: newScale },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    const { money = 0, happiness = 0 } = this.resources || {};
    const { moneyPerSec = 0, popPerSec = 0 } = this.rates || {};
    const { residential = 0, commerce = 0, industry = 0 } = this.demand || {};

    return html`
      <div class="resource-bar">
        <!-- HUD Group: Core Indicators -->
        <div class="hud-group">
          ${this._renderEconomyPill(money, moneyPerSec)}
          ${this._renderPopulationPill(popPerSec)}
          ${this._renderHappinessPill(happiness)}
        </div>

        <!-- HUD Group: City Diagnostics -->
        <div class="hud-group">
          <div class="demand-panel">
            <span class="demand-panel-title">Demandas</span>
            <div class="demand-columns">
              ${this._renderDemandBar('residential', residential)}
              ${this._renderDemandBar('commerce', commerce)}
              ${this._renderDemandBar('industry', industry)}
            </div>
          </div>
          
          ${this._renderEmploymentPill()}
          ${this._renderPollutionPill(this.pollution || 0)}
        </div>

        <!-- HUD Group: Time Controls & Calendar -->
        <div class="hud-group">
          ${this._renderCalendarPill()}
          ${this._renderTimeControls()}
        </div>

        <!-- HUD Group: System controls -->
        <div class="system-group">
          ${this.prestigeMultiplier > 1 ? html`
            <div class="prestige-badge" title="Multiplicador por prestigio municipal">
              ${unsafeHTML(getIcon('prestige'))}
              <span>×${this.prestigeMultiplier.toFixed(1)}</span>
            </div>
          ` : ''}

          <button class="system-btn" @click=${this._openSynergyGuide} title="Guía de Sinergias y Combinaciones">
            ${unsafeHTML(getIcon('help'))}
          </button>

          <button class="system-btn" @click=${this._openSettings} title="Configuración de la ciudad">
            ${unsafeHTML(getIcon('settings_gear'))}
          </button>
        </div>
      </div>
    `;
  }
}

customElements.define('resource-bar', ResourceBar);