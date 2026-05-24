import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class ToastNotifications extends LitElement {
  static properties = {
    toasts: { type: Array, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
    }

    .toast {
      background: #FFFFFF;
      border-radius: 8px;
      padding: 12px 16px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      color: #181C1E;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: slideIn 0.3s ease;
      pointer-events: auto;
      max-width: 300px;
    }

    .toast.success {
      border-left: 4px solid #10B981;
    }

    .toast.error {
      border-left: 4px solid #E63946;
    }

    .toast.warning {
      border-left: 4px solid #F59E0B;
    }

    .toast.info {
      border-left: 4px solid #4361EE;
    }

    .toast-icon {
      font-size: 18px;
    }

    .toast-icon svg {
      width: 20px;
      height: 20px;
    }

    .toast-message {
      flex: 1;
    }

    .toast-close {
      background: none;
      border: none;
      font-size: 16px;
      cursor: pointer;
      color: #6C757D;
      padding: 0;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: background 0.2s ease;
    }

    .toast-close:hover {
      background: #F1F4F7;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }

    .toast.removing {
      animation: slideOut 0.3s ease forwards;
    }
  `;

  constructor() {
    super();
    this.toasts = [];
    this._toastId = 0;
    this._boundShowToast = this._showToast.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('game-toast', this._boundShowToast);
    window.addEventListener('disaster-occurred', (e) => {
      this._showToast({
        message: '¡Desastre! Una zona ha sido destruida',
        type: 'error',
        duration: 4000
      });
    });
    window.addEventListener('decay-occurred', (e) => {
      const count = e.detail.cards?.length || 1;
      this._showToast({
        message: `Decaimiento de ${count} carta(s) en mano`,
        type: 'warning',
        duration: 3000
      });
    });
    window.addEventListener('corruption-occurred', (e) => {
      this._showToast({
        message: '¡Corrupción! Una zona reduce sus ingresos al 50%',
        type: 'warning',
        duration: 4000
      });
    });
    window.addEventListener('offline-gains', (e) => {
      const { money, citizens, time } = e.detail;
      const timeStr = this._formatTime(time);
      this._showToast({
        message: `¡Bienvenido de vuelta! +$${Math.floor(money)} y +${citizens} ciudadanos (${timeStr} fuera de línea)`,
        type: 'success',
        duration: 5000
      });
    });
    window.addEventListener('upgrade-bought', (e) => {
      this._showToast({
        message: `¡Mejora comprada!`,
        type: 'success',
        duration: 2000
      });
    });
    window.addEventListener('card-bought', () => {
      this._showToast({
        message: '¡Nueva carta en mano!',
        type: 'info',
        duration: 2000
      });
    });
    window.addEventListener('card-placed', () => {
      this._showToast({
        message: 'Carta colocada',
        type: 'info',
        duration: 1500
      });
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('game-toast', this._boundShowToast);
  }

  _showToast(detail) {
    const { message, type = 'info', duration = 3000 } = detail;
    const id = ++this._toastId;

    const toast = {
      id,
      message,
      type,
      removing: false
    };

    this.toasts = [...this.toasts, toast];

    if (duration > 0) {
      setTimeout(() => this._removeToast(id), duration);
    }
  }

  _removeToast(id) {
    const toast = this.toasts.find(t => t.id === id);
    if (toast) {
      toast.removing = true;
      this.toasts = [...this.toasts];

      setTimeout(() => {
        this.toasts = this.toasts.filter(t => t.id !== id);
      }, 300);
    }
  }

  _formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  }

  _getToastIcon(type) {
    switch (type) {
      case 'success': return getIcon('checkmark');
      case 'error': return getIcon('cross');
      case 'warning': return getIcon('warning');
      case 'info':
      default: return 'ℹ';
    }
  }

  render() {
    return html`
      ${this.toasts.map(toast => html`
        <div class="toast ${toast.type} ${toast.removing ? 'removing' : ''}">
          <span class="toast-icon">${unsafeHTML(this._getToastIcon(toast.type))}</span>
          <span class="toast-message">${toast.message}</span>
          <button class="toast-close" @click=${() => this._removeToast(toast.id)}>×</button>
        </div>
      `)}
    `;
  }
}

customElements.define('toast-notifications', ToastNotifications);