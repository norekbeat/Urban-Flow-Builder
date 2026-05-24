import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { CHALLENGE_TYPES, CHALLENGE_TIERS } from '../game/DailyChallenges.js';
import { getIcon } from '../assets/GameIcons.js';

export class DailyChallengePanel extends LitElement {
  static properties = {
    challenge: { type: Object, hasChanged: () => true },
    streakCount: { type: Number },
    longestStreak: { type: Number }
  };

  static styles = css`
    :host {
      display: block;
    }

    .challenge-panel {
      background: #FFFFFF;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      font-family: 'Inter', sans-serif;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .panel-title {
      font-size: 14px;
      font-weight: 700;
      color: #181C1E;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .streak-badge {
      background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
      color: white;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .streak-badge.active {
      animation: streakPulse 1.5s ease infinite;
    }

    @keyframes streakPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    .challenge-card {
      background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
      border-radius: 10px;
      padding: 16px;
      position: relative;
      overflow: hidden;
    }

    .challenge-card.completed {
      background: linear-gradient(135deg, #D4EDDA 0%, #C3E6CB 100%);
    }

    .challenge-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: var(--tier-color, #6C757D);
    }

    .challenge-card.easy::before { background: #10B981; }
    .challenge-card.medium::before { background: #F59E0B; }
    .challenge-card.hard::before { background: #EF4444; }
    .challenge-card.epic::before { background: #8B5CF6; }

    .challenge-icon {
      font-size: 32px;
      margin-bottom: 8px;
    }

    .panel-title svg,
    .reward-item svg {
      width: 20px !important;
      height: 20px !important;
      vertical-align: middle;
    }

    .challenge-icon svg {
      width: 32px !important;
      height: 32px !important;
      vertical-align: middle;
    }

    .streak-badge svg,
    .streak-info svg {
      width: 14px !important;
      height: 14px !important;
      vertical-align: middle;
    }

    .time-remaining svg {
      width: 16px !important;
      height: 16px !important;
      vertical-align: middle;
    }

    .challenge-name {
      font-size: 16px;
      font-weight: 700;
      color: #181C1E;
      margin-bottom: 4px;
    }

    .challenge-description {
      font-size: 13px;
      color: #6C757D;
      margin-bottom: 12px;
    }

    .progress-container {
      margin-bottom: 12px;
    }

    .progress-bar {
      height: 8px;
      background: rgba(0, 0, 0, 0.1);
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 4px;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4361EE 0%, #7C3AED 100%);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .challenge-card.completed .progress-fill {
      background: linear-gradient(90deg, #10B981 0%, #059669 100%);
    }

    .progress-text {
      font-size: 11px;
      color: #6C757D;
      text-align: right;
    }

    .time-remaining {
      font-size: 12px;
      color: #6C757D;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .reward-preview {
      display: flex;
      gap: 12px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid rgba(0, 0, 0, 0.1);
    }

    .reward-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
      color: #181C1E;
    }

    .reward-item.xp {
      color: #8B5CF6;
    }

    .reward-item.money {
      color: #10B981;
    }

    .tier-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      color: white;
      margin-left: 8px;
    }

    .tier-badge.easy { background: #10B981; }
    .tier-badge.medium { background: #F59E0B; }
    .tier-badge.hard { background: #EF4444; }
    .tier-badge.epic { background: #8B5CF6; }

    .streak-fire {
      display: inline-block;
      margin-left: 4px;
    }

    .streak-info {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #6C757D;
      margin-top: 8px;
    }

    .no-challenge {
      text-align: center;
      padding: 20px;
      color: #6C757D;
      font-size: 13px;
    }
  `;

  constructor() {
    super();
    this.challenge = null;
    this.streakCount = 0;
    this.longestStreak = 0;
  }

  _formatTime(ms) {
    if (ms <= 0) return '0:00';
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  render() {
    if (!this.challenge) {
      return html`
        <div class="challenge-panel">
          <div class="panel-header">
            <div class="panel-title"><span>${unsafeHTML(getIcon('chal_dedicated'))}</span> Desafío Diario</div>
          </div>
          <div class="no-challenge">Cargando...</div>
        </div>
      `;
    }

    const c = this.challenge;
    const isCompleted = c.isCompleted;
    const tierClass = c.tier || 'medium';

    return html`
      <div class="challenge-panel">
        <div class="panel-header">
          <div class="panel-title"><span>${unsafeHTML(getIcon('chal_dedicated'))}</span> Desafío Diario</div>
          ${this.streakCount > 0 ? html`
            <div class="streak-badge active">
              <span>${unsafeHTML(getIcon('fire'))}</span> ${this.streakCount}
            </div>
          ` : ''}
        </div>

        <div class="challenge-card ${tierClass} ${isCompleted ? 'completed' : ''}">
          <div class="challenge-icon">${unsafeHTML(getIcon(c.icon) || getIcon('target'))}</div>
          <div class="challenge-name">
            ${c.name}
            <span class="tier-badge ${tierClass}">${tierClass}</span>
          </div>
          <div class="challenge-description">${c.description}</div>

          <div class="progress-container">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${Math.min(100, c.progressPercent)}%"></div>
            </div>
            <div class="progress-text">${c.progress} / ${c.target}</div>
          </div>

          <div class="time-remaining">
            <span>${unsafeHTML(getIcon('clock'))}</span> ${this._formatTime(c.timeRemaining)}
          </div>

          <div class="reward-preview">
            <div class="reward-item xp"><span>${unsafeHTML(getIcon('star'))}</span> ${c.xpReward} XP</div>
            <div class="reward-item money"><span>${unsafeHTML(getIcon('money'))}</span> $${c.moneyReward}</div>
          </div>

          ${this.streakCount > 0 ? html`
            <div class="streak-info">
              <span>Racha actual: <span>${unsafeHTML(getIcon('fire'))}</span> ${this.streakCount}</span>
              <span>Mejor: ${this.longestStreak}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }
}

customElements.define('daily-challenge-panel', DailyChallengePanel);