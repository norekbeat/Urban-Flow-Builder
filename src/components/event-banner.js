import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class EventBanner extends LitElement {
  static properties = {
    events: { type: Array, hasChanged: () => true }
  };

  static styles = css`
    :host {
      display: block;
    }

    .event-container {
      position: fixed;
      top: 60px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 400px;
      width: 100%;
      padding: 0 16px;
    }

    .event-banner {
      background: white;
      border-radius: 12px;
      padding: 12px 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      gap: 12px;
      animation: slideDown 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      border-left: 4px solid var(--event-color, #FFD700);
    }

    .event-banner.ending {
      animation: pulseWarning 1s ease infinite;
    }

    @keyframes slideDown {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @keyframes pulseWarning {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    .event-icon {
      font-size: 28px;
      flex-shrink: 0;
    }

    .event-icon svg {
      width: 28px !important;
      height: 28px !important;
      display: block;
    }

    .event-info {
      flex: 1;
      min-width: 0;
    }

    .event-name {
      font-size: 14px;
      font-weight: 700;
      color: #181C1E;
      margin-bottom: 2px;
    }

    .event-description {
      font-size: 12px;
      color: #6C757D;
    }

    .event-timer {
      flex-shrink: 0;
      text-align: right;
    }

    .timer-value {
      font-size: 16px;
      font-weight: 700;
      color: #181C1E;
    }

    .timer-label {
      font-size: 10px;
      color: #6C757D;
      text-transform: uppercase;
    }

    .timer-critical {
      color: #EF4444;
      animation: blink 1s ease infinite;
    }

    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .no-events {
      display: none;
    }
  `;

  constructor() {
    super();
    this.events = [];
  }

  _formatTime(ms) {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  render() {
    if (!this.events || this.events.length === 0) {
      return html`<div class="no-events"></div>`;
    }

    return html`
      <div class="event-container">
        ${this.events.map(event => {
          const isEnding = event.remainingTime < 5 * 60 * 1000;
          return html`
            <div 
              class="event-banner ${isEnding ? 'ending' : ''}"
              style="--event-color: ${event.color}"
            >
              <div class="event-icon">${unsafeHTML(getIcon(event.icon) || getIcon('clock'))}</div>
              <div class="event-info">
                <div class="event-name">${event.name}</div>
                <div class="event-description">${event.description}</div>
              </div>
              <div class="event-timer">
                <div class="timer-value ${isEnding ? 'timer-critical' : ''}">
                  ${this._formatTime(event.remainingTime)}
                </div>
                <div class="timer-label">restante</div>
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }
}

customElements.define('event-banner', EventBanner);