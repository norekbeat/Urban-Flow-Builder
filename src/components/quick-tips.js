import { LitElement, html, css } from 'lit';
import { settingsManager } from '../game/SettingsManager.js';

export class QuickTips extends LitElement {
  static properties = {
    _isVisible: { type: Boolean, state: true },
    _currentTip: { type: Object, state: true },
    _tipIndex: { type: Number, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      bottom: 100px;
      right: 20px;
      z-index: 800;
    }

    .tip-container {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      padding: 12px 16px;
      max-width: 260px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(0, 0, 0, 0.05);
      animation: tipEnter 0.4s ease;
    }

    @keyframes tipEnter {
      from {
        opacity: 0;
        transform: translateX(20px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .tip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .tip-label {
      font-size: 10px;
      font-weight: 600;
      color: #007BFF;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .tip-dismiss {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: none;
      background: #E9ECEF;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: background 0.2s ease;
    }

    .tip-dismiss:hover {
      background: #DEE2E6;
    }

    .tip-dismiss svg {
      width: 10px;
      height: 10px;
      fill: #6C757D;
    }

    .tip-text {
      font-size: 13px;
      color: #181C1E;
      line-height: 1.4;
      margin: 0;
    }
  `;

  constructor() {
    super();
    this._isVisible = false;
    this._currentTip = null;
    this._tipIndex = 0;
    this._tipInterval = null;
    this._tips = [
      { text: "¿Sabías que? Haz clic en las cartas de tu mano para rotarlas antes de colocarlas." },
      { text: "Los parques aumentan la felicidad, lo que atrae más ciudadanos a tu ciudad." },
      { text: "Mantén el empleo alto para maximizar tus ingresos por impuestos de comercio e industria." },
      { text: "Las cartas de mayor rareza tienen mejores bonificaciones de zona y multiplicadores de ingreso." },
      { text: "El multiplicador de prestigio se aplica a todas las fuentes de ingreso - ¡planifica con anticipación!" },
      { text: "Equilibra zonas residenciales y comerciales para un crecimiento óptimo." },
      { text: "¡Cuidado con los desastres - pueden destruir tus cartas placedas!" },
      { text: "Mejora tu tasa de impuesto sobre la renta para ganar más dinero por ciudadano." },
      { text: "Completa colecciones para desbloquear potentes bonificaciones de conjunto." },
      { text: "¡Los desafíos diarios se reinician cada día - ¡complétalos para obtener recompensas!" }
    ];
  }

  connectedCallback() {
    super.connectedCallback();
    this._startTipRotation();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._tipInterval) clearInterval(this._tipInterval);
  }

  _startTipRotation() {
    if (!settingsManager.getSetting('showQuickTips')) return;

    this._showRandomTip();
    
    this._tipInterval = setInterval(() => {
      if (settingsManager.getSetting('showQuickTips')) {
        this._showRandomTip();
      }
    }, 120000);
  }

  _showRandomTip() {
    const randomIndex = Math.floor(Math.random() * this._tips.length);
    this._currentTip = this._tips[randomIndex];
    this._isVisible = true;
  }

  _dismiss() {
    this._isVisible = false;
    if (this._tipInterval) {
      clearInterval(this._tipInterval);
    }
    setTimeout(() => {
      if (settingsManager.getSetting('showQuickTips')) {
        this._tipInterval = setInterval(() => {
          if (settingsManager.getSetting('showQuickTips')) {
            this._showRandomTip();
          }
        }, 120000);
      }
    }, 60000);
  }

  render() {
    if (!this._isVisible || !this._currentTip) return html``;

    return html`
      <div class="tip-container">
        <div class="tip-header">
          <span class="tip-label">Consejo</span>
          <button class="tip-dismiss" @click=${this._dismiss}>
            <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <p class="tip-text">${this._currentTip.text}</p>
      </div>
    `;
  }
}

customElements.define('quick-tips', QuickTips);