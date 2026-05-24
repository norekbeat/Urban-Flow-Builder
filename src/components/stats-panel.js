import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class StatsPanel extends LitElement {
  static properties = {
    stats: { type: Object, hasChanged: () => true },
    prestige: { type: Object, hasChanged: () => true },
    unlocks: { type: Object, hasChanged: () => true },
    upgrades: { type: Object, hasChanged: () => true },
    achievementsCount: { type: Number, hasChanged: () => true },
    metaProgression: { type: Object, hasChanged: () => true },
    activeEventsCount: { type: Number, hasChanged: () => true }
  };

  static styles = css`
    :host {
      display: block;
      font-family: var(--font-sans);
    }

    .stats-panel {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      box-shadow: var(--shadow-md);
      border: 1px solid var(--border-color);
    }

    .panel-title {
      font-size: var(--font-size-md);
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
    }

    .stat-item {
      background: var(--neutral-100);
      padding: 12px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }

    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      text-transform: uppercase;
      margin-bottom: 4px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--text-main);
    }

    .stat-value svg,
    .stat-item svg,
    .panel-title svg {
      width: 20px !important;
      height: 20px !important;
      vertical-align: middle;
    }

    .action-button svg,
    .achievements-btn svg,
    .events-indicator svg {
      width: 18px !important;
      height: 18px !important;
      flex-shrink: 0;
      vertical-align: middle;
    }

    .unlock-item svg {
      width: 14px !important;
      height: 14px !important;
      vertical-align: middle;
      display: inline-block;
    }

    .section-title {
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--text-main);
      margin: 16px 0 8px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 8px;
    }

    .prestige-info {
      background: linear-gradient(135deg, var(--warning) 0%, var(--warning-hover) 100%);
      color: var(--text-inverse);
      padding: 16px;
      border-radius: var(--radius-md);
      margin-bottom: 16px;
      text-align: center;
      box-shadow: 0 4px 12px var(--warning-glow);
    }

    .prestige-multiplier {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      margin-bottom: 4px;
    }

    .prestige-count {
      font-size: var(--font-size-base);
      opacity: 0.9;
    }

    .action-buttons {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .action-button {
      padding: 12px;
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast) ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-family: var(--font-sans);
    }

    .action-button.primary {
      background: var(--primary);
      color: var(--text-inverse);
      box-shadow: 0 2px 4px var(--primary-glow);
    }

    .action-button.primary:hover {
      background: var(--primary-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 8px var(--primary-glow);
    }

    .action-button.primary:active {
      transform: translateY(0);
    }

    .action-button.secondary {
      background: var(--neutral-100);
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }

    .action-button.secondary:hover {
      background: var(--neutral-200);
      border-color: var(--border-color-hover);
      transform: translateY(-1px);
    }

    .action-button.secondary:active {
      transform: translateY(0);
    }

    .action-button.danger {
      background: var(--danger-light);
      color: var(--danger);
      border: 1px solid rgba(239, 68, 68, 0.15);
    }

    .action-button.danger:hover {
      background: rgba(239, 68, 68, 0.12);
      border-color: var(--danger);
      transform: translateY(-1px);
    }

    .action-button.danger:active {
      transform: translateY(0);
    }

    .unlock-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 16px;
    }

    .unlock-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--font-size-sm);
      color: var(--text-muted);
    }

    .unlock-item.unlocked {
      color: var(--secondary);
    }

    .file-input {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
      pointer-events: none;
    }

    .level-section {
      background: linear-gradient(135deg, var(--neutral-900) 0%, var(--neutral-800) 100%);
      border-radius: var(--radius-md);
      padding: 12px;
      color: var(--text-inverse);
      margin-bottom: 16px;
      border: 1px solid var(--border-color);
    }

    .level-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .level-title {
      font-size: var(--font-size-xs);
      text-transform: uppercase;
      opacity: 0.8;
      letter-spacing: 0.5px;
    }

    .level-value {
      font-size: var(--font-size-xl);
      font-weight: 700;
      color: var(--warning);
    }

    .xp-bar {
      height: 6px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: var(--radius-full);
      overflow: hidden;
      margin-bottom: 4px;
    }

    .xp-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--warning) 0%, var(--warning-hover) 100%);
      transition: width 0.3s ease;
    }

    .xp-text {
      font-size: var(--font-size-xs);
      opacity: 0.7;
    }

    .achievements-btn {
      background: linear-gradient(135deg, var(--warning) 0%, var(--warning-hover) 100%);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-md);
      padding: 10px 16px;
      font-size: var(--font-size-base);
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      transition: all var(--transition-fast) ease;
      box-shadow: 0 2px 4px var(--warning-glow);
    }

    .achievements-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px var(--warning-glow);
    }

    .achievements-count {
      background: rgba(255, 255, 255, 0.2);
      border-radius: var(--radius-full);
      padding: 2px 8px;
      font-size: var(--font-size-xs);
    }

    .events-indicator {
      background: linear-gradient(135deg, #9C27B0 0%, #673AB7 100%);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-md);
      padding: 10px 16px;
      font-size: var(--font-size-base);
      font-weight: 600;
      cursor: default;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      margin-top: 8px;
      box-sizing: border-box;
    }

    .events-indicator.has-events {
      animation: pulse 2s ease infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }

    .events-dot {
      width: 8px;
      height: 8px;
      background: #4CAF50;
      border-radius: var(--radius-full);
    }
  `;

  constructor() {
    super();
    this._fileInputRef = html`<input type="file" class="file-input" accept=".json" />`;
  }

  _formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  }

  _formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  _handlePrestige() {
    if (confirm('¿Estás seguro de querer "Reelegir alcalde"? Esto reseteará tu ciudad pero mantendrás un multiplicador permanente.')) {
      this.dispatchEvent(new CustomEvent('prestige-activated', {
        bubbles: true,
        composed: true
      }));
    }
  }

  _handleExport() {
    this.dispatchEvent(new CustomEvent('export-save', {
      bubbles: true,
      composed: true
    }));
  }

  _handleImport(e) {
    const file = e.target.files[0];
    if (file) {
      this.dispatchEvent(new CustomEvent('import-save', {
        detail: { file },
        bubbles: true,
        composed: true
      }));
    }
  }

  _handleStartOver() {
    if (confirm('¿Estás seguro de que quieres empezar de nuevo? Se borrarán TODOS tus datos, incluyendo el prestigio.')) {
      this.dispatchEvent(new CustomEvent('game-reset', {
        bubbles: true,
        composed: true
      }));
    }
  }

  _handleOpenAchievements() {
    this.dispatchEvent(new CustomEvent('open-achievements', {
      bubbles: true,
      composed: true
    }));
  }

  _getLevelProgress() {
    if (this.metaProgression && this.metaProgression.getLevelProgress) {
      return this.metaProgression.getLevelProgress();
    }
    return { level: 1, currentXP: 0, xpNeeded: 100, progressPercent: 0 };
  }

  render() {
    const stats = this.stats || {};
    const prestige = this.prestige || { count: 0, multiplier: 1 };
    const unlocks = this.unlocks || {};
    const levelProgress = this._getLevelProgress();

    const playTime = stats.startTime ? this._formatTime(Date.now() - stats.startTime) : '0s';

    return html`
      <div class="stats-panel">
        <div class="panel-title">
          ${unsafeHTML(getIcon('stats'))} Estadísticas
        </div>

        <div class="level-section">
          <div class="level-header">
            <span class="level-title">Nivel</span>
            <span class="level-value">${levelProgress.level}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${levelProgress.progressPercent}%"></div>
          </div>
          <div class="xp-text">${Math.floor(levelProgress.currentXP)} / ${levelProgress.xpNeeded} XP</div>
        </div>

        <button class="achievements-btn" @click=${this._handleOpenAchievements}>
          ${unsafeHTML(getIcon('achievements'))} Logros
          <span class="achievements-count">${this.achievementsCount || 0}</span>
        </button>

        <div class="events-indicator ${(this.activeEventsCount || 0) > 0 ? 'has-events' : ''}">
          ${unsafeHTML(getIcon('clock'))} Eventos
          ${(this.activeEventsCount || 0) > 0 ? html`<span class="events-dot"></span>` : ''}
          ${this.activeEventsCount || 0}
        </div>

        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-label">Dinero total</div>
            <div class="stat-value">${unsafeHTML(getIcon('money'))} ${this._formatNumber(stats.totalMoneyEarned || 0)}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Cartas Colocadas</div>
            <div class="stat-value">${unsafeHTML(getIcon('card'))} ${stats.totalCardsPlaced || 0}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Desastres</div>
            <div class="stat-value">${unsafeHTML(getIcon('fire'))} ${stats.totalDisasters || 0}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Corrupciones</div>
            <div class="stat-value">${unsafeHTML(getIcon('warning'))} ${stats.totalCorruptions || 0}</div>
          </div>
        </div>

        <div class="section-title">Tiempo de juego</div>
        <div class="stat-item">
          <div class="stat-label">Duración</div>
          <div class="stat-value">${unsafeHTML(getIcon('clock'))} ${playTime}</div>
        </div>

        <div class="section-title">Desbloqueos</div>
        <div class="unlock-list">
          <div class="unlock-item ${unlocks.uncommon ? 'unlocked' : ''}">
            ${unlocks.uncommon ? unsafeHTML(getIcon('checkmark')) : '●'} Poco común (50 ${unsafeHTML(getIcon('citizens'))})
          </div>
          <div class="unlock-item ${unlocks.rare ? 'unlocked' : ''}">
            ${unlocks.rare ? unsafeHTML(getIcon('checkmark')) : '●'} Raro (200 ${unsafeHTML(getIcon('citizens'))})
          </div>
          <div class="unlock-item ${unlocks.epic ? 'unlocked' : ''}">
            ${unlocks.epic ? unsafeHTML(getIcon('checkmark')) : '●'} Épico (500 ${unsafeHTML(getIcon('citizens'))})
          </div>
          <div class="unlock-item ${unlocks.legendary ? 'unlocked' : ''}">
            ${unlocks.legendary ? unsafeHTML(getIcon('checkmark')) : '●'} Legendario (1000 ${unsafeHTML(getIcon('citizens'))})
          </div>
        </div>

        ${prestige.count > 0 ? html`
          <div class="prestige-info">
            <div class="prestige-multiplier">×${prestige.multiplier.toFixed(2)}</div>
            <div class="prestige-count">${prestige.count} vez(es) como alcalde</div>
          </div>
        ` : ''}

        <div class="action-buttons">
          <button class="action-button primary" @click=${this._handlePrestige}>
            ${unsafeHTML(getIcon('prestige'))} Reelegir alcalde
          </button>

          <button class="action-button secondary" @click=${this._handleExport}>
            ${unsafeHTML(getIcon('export'))} Exportar partida
          </button>

          <label class="action-button secondary">
            ${unsafeHTML(getIcon('import'))} Importar partida
            <input type="file" class="file-input" accept=".json" @change=${this._handleImport} />
          </label>

          <button class="action-button danger" @click=${this._handleStartOver}>
            ${unsafeHTML(getIcon('reset'))} Empezar de nuevo
          </button>
        </div>
      </div>
    `;
  }
}

customElements.define('stats-panel', StatsPanel);
