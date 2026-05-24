import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class CompactStats extends LitElement {
  static properties = {
    stats: { type: Object, state: true },
    activeEvents: { type: Number, state: true },
    collectionBonuses: { type: Number, state: true }
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
      justify-content: center;
      width: 100%;
    }

    .stat-pill {
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 12px;
      padding: 5px 10px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
    }

    .stat-icon {
      display: flex;
      align-items: center;
    }

    .stat-icon svg {
      width: 14px !important;
      height: 14px !important;
    }

    .stat-value {
      color: #181c1e;
    }

    .stat-highlight {
      color: #10b981;
    }

    .stat-danger {
      color: #ef4444;
    }

    .stat-warning {
      color: #f59e0b;
    }

    .event-indicator {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      padding: 5px 10px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 700;
      border: 1px solid rgba(239, 68, 68, 0.15);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: eventPulse 2s ease infinite;
    }

    @keyframes eventPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    .collection-indicator {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 5px 10px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 700;
      border: 1px solid rgba(16, 185, 129, 0.15);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `;

  constructor() {
    super();
    this.stats = {};
    this.activeEvents = 0;
    this.collectionBonuses = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    this._interval = setInterval(() => this.requestUpdate(), 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._interval) clearInterval(this._interval);
  }

  render() {
    const stats = this.stats || {};
    const streakCount = stats.streakCount || 0;
    const activeEvents = this.activeEvents || 0;
    const collectionBonuses = this.collectionBonuses || 0;

    return html`
      ${streakCount > 0 ? html`
        <div class="stat-pill">
          <span class="stat-icon">${unsafeHTML(getIcon('fire'))}</span>
          <span class="stat-value stat-highlight">${streakCount}</span>
        </div>
      ` : ''}

      ${activeEvents > 0 ? html`
        <div class="event-indicator">
          ${activeEvents} evento${activeEvents > 1 ? 's' : ''} activo${activeEvents > 1 ? 's' : ''}
        </div>
      ` : ''}

      ${collectionBonuses > 0 ? html`
        <div class="collection-indicator">
          +${collectionBonuses}% de Conjuntos
        </div>
      ` : ''}
    `;
  }
}

customElements.define('compact-stats', CompactStats);