import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class AchievementNotification extends LitElement {
  static properties = {
    visible: { type: Boolean, state: true },
    achievement: { type: Object, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10000;
      pointer-events: none;
    }

    .notification {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      border: 2px solid #f59e0b;
      border-radius: 12px;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 8px 32px rgba(245, 158, 11, 0.3);
      animation: slideDown 0.5s ease, glow 2s ease-in-out infinite;
      min-width: 320px;
    }

    .notification.hidden {
      display: none;
    }

    .icon-container {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      animation: bounce 0.6s ease infinite;
    }

    .content {
      flex: 1;
    }

    .title {
      color: #f59e0b;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }

    .name {
      color: white;
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 2px;
    }

    .description {
      color: #9ca3af;
      font-size: 12px;
    }

    .reward {
      background: rgba(245, 158, 11, 0.2);
      border-radius: 8px;
      padding: 8px 12px;
      text-align: center;
    }

    .reward-label {
      color: #f59e0b;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .reward-value {
      color: white;
      font-size: 16px;
      font-weight: 700;
    }

    .particles {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .particle {
      position: absolute;
      width: 8px;
      height: 8px;
      background: #f59e0b;
      border-radius: 50%;
      animation: particleFly 1s ease-out forwards;
    }

    @keyframes slideDown {
      from {
        transform: translateY(-100px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @keyframes glow {
      0%, 100% {
        box-shadow: 0 8px 32px rgba(245, 158, 11, 0.3);
      }
      50% {
        box-shadow: 0 8px 48px rgba(245, 158, 11, 0.5);
      }
    }

    @keyframes bounce {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.1);
      }
    }

    @keyframes particleFly {
      0% {
        transform: translate(0, 0) scale(1);
        opacity: 1;
      }
      100% {
        transform: translate(var(--tx), var(--ty)) scale(0);
        opacity: 0;
      }
    }

    @keyframes fadeOut {
      from {
        opacity: 1;
        transform: translateY(0);
      }
      to {
        opacity: 0;
        transform: translateY(-20px);
      }
    }

    .notification.removing {
      animation: fadeOut 0.5s ease forwards;
    }
  `;

  constructor() {
    super();
    this.visible = false;
    this.achievement = null;
    this._queue = [];
    this._isShowing = false;
    this._boundAchievementsHandler = this._handleAchievementsUnlocked.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('achievements-unlocked', this._boundAchievementsHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('achievements-unlocked', this._boundAchievementsHandler);
  }

  _handleAchievementsUnlocked(e) {
    const { achievements } = e.detail;
    for (const achievement of achievements) {
      this._queue.push(achievement);
    }
    this._processQueue();
  }

  _processQueue() {
    if (this._isShowing || this._queue.length === 0) return;

    this._isShowing = true;
    const achievement = this._queue.shift();
    this.achievement = achievement;
    this.visible = true;

    this._createParticles();

    setTimeout(() => {
      this.visible = false;
      this._isShowing = false;
      setTimeout(() => {
        this.achievement = null;
        this._processQueue();
      }, 500);
    }, 4000);
  }

  _createParticles() {
    const container = this.shadowRoot?.querySelector('.particles');
    if (!container) return;

    container.innerHTML = '';
    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      const angle = (i / 12) * Math.PI * 2;
      const distance = 60 + Math.random() * 40;
      particle.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
      particle.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);
      particle.style.left = '24px';
      particle.style.top = '24px';
      particle.style.animationDelay = `${Math.random() * 0.2}s`;
      container.appendChild(particle);
    }
  }

  render() {
    if (!this.visible || !this.achievement) {
      return html`<div class="notification hidden"></div>`;
    }

    const reward = this.achievement.reward || {};

    return html`
      <div class="notification">
        <div class="particles"></div>
        <div class="icon-container">${unsafeHTML(getIcon(this.achievement.icon)) || unsafeHTML(getIcon('trophy'))}</div>
        <div class="content">
          <div class="title">${unsafeHTML(getIcon('achievements'))} Logro Desbloqueado</div>
          <div class="name">${this.achievement.name}</div>
          <div class="description">${this.achievement.description}</div>
        </div>
        ${reward.xp ? html`
          <div class="reward">
            <div class="reward-label">XP</div>
            <div class="reward-value">+${reward.xp}</div>
          </div>
        ` : ''}
      </div>
    `;
  }
}

customElements.define('achievement-notification', AchievementNotification);