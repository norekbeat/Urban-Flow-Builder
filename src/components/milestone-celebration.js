import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';
import { soundManager } from '../game/SoundManager.js';

export class MilestoneCelebration extends LitElement {
  static properties = {
    _isVisible: { type: Boolean, state: true },
    _milestone: { type: Object, state: true },
    _particles: { type: Array, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 3000;
      display: none;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    :host([visible]) {
      display: flex;
    }

    .celebration-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .celebration-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      padding: 40px 60px;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
      pointer-events: auto;
      animation: cardEnter 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      cursor: pointer;
    }

    @keyframes cardEnter {
      from {
        opacity: 0;
        transform: scale(0.5) rotate(-10deg);
      }
      to {
        opacity: 1;
        transform: scale(1) rotate(0deg);
      }
    }

    .celebration-icon {
      font-size: 48px;
      margin-bottom: 16px;
      animation: iconBounce 0.6s ease infinite;
    }

    .celebration-icon svg {
      width: 48px !important;
      height: 48px !important;
      display: block;
      margin: 0 auto;
    }

    @keyframes iconBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }

    .celebration-title {
      font-size: 28px;
      font-weight: 700;
      color: white;
      margin: 0 0 8px 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }

    .celebration-subtitle {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.9);
      margin: 0;
    }

    .dismiss-hint {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
    }

    .particle {
      position: absolute;
      width: 10px;
      height: 10px;
      border-radius: 2px;
      pointer-events: none;
    }

    @keyframes particleFall {
      0% {
        transform: translateY(-100vh) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(720deg);
        opacity: 0;
      }
    }
  `;

  constructor() {
    super();
    this._isVisible = false;
    this._milestone = null;
    this._particles = [];
    this._timeoutId = null;
    this._boundMilestoneHandler = (e) => this._showCelebration(e.detail);
    this._boundDismissHandler = () => this._dismiss();
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('milestone-reached', this._boundMilestoneHandler);
    this.addEventListener('click', this._boundDismissHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._timeoutId) clearTimeout(this._timeoutId);
    window.removeEventListener('milestone-reached', this._boundMilestoneHandler);
    this.removeEventListener('click', this._boundDismissHandler);
  }

  _showCelebration(milestone) {
    this._milestone = milestone;
    this._isVisible = true;
    this.setAttribute('visible', '');
    this._createParticles();

    soundManager.playSetCompleted();

    this._timeoutId = setTimeout(() => this._dismiss(), 4000);
  }

  _dismiss() {
    if (this._timeoutId) clearTimeout(this._timeoutId);
    this._isVisible = false;
    this.removeAttribute('visible');
    this._particles = [];
  }

  _createParticles() {
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    const particles = [];
    
    for (let i = 0; i < 50; i++) {
      particles.push({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 2,
        duration: 2 + Math.random() * 2,
        size: 6 + Math.random() * 8
      });
    }
    
    this._particles = particles;
  }

  render() {
    if (!this._isVisible || !this._milestone) return html``;

    const { icon, title, subtitle } = this._milestone;

    return html`
      <div class="celebration-overlay">
        <div class="celebration-card">
          <div class="celebration-icon">${unsafeHTML(getIcon(icon) || getIcon('trophy'))}</div>
          <h2 class="celebration-title">${title}</h2>
          <p class="celebration-subtitle">${subtitle}</p>
        </div>
        <span class="dismiss-hint">Haz clic para cerrar</span>
      </div>
      ${this._particles.map(p => html`
        <div class="particle" style="
          left: ${p.x}%;
          background: ${p.color};
          width: ${p.size}px;
          height: ${p.size}px;
          animation: particleFall ${p.duration}s linear ${p.delay}s infinite;
        "></div>
      `)}
    `;
  }
}

customElements.define('milestone-celebration', MilestoneCelebration);