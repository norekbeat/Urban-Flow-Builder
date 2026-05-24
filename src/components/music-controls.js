import { LitElement, html, css } from 'lit';
import { soundManager } from '../game/SoundManager.js';
import { settingsManager } from '../game/SettingsManager.js';

export class MusicControls extends LitElement {
  static properties = {
    _isOpen: { type: Boolean, state: true },
    _volume: { type: Number, state: true },
    _isMuted: { type: Boolean, state: true },
    _currentTrack: { type: String, state: true },
    _position: { type: Object, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      z-index: 500;
    }

    .music-toggle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .music-toggle:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    }

    .music-toggle svg {
      width: 20px;
      height: 20px;
      fill: #6C757D;
    }

    .music-toggle svg path {
      fill: inherit;
    }

    .music-toggle.muted svg {
      fill: #DC3545;
    }

    .music-toggle.active svg {
      fill: #28A745;
    }

    .music-panel {
      position: absolute;
      bottom: 48px;
      left: 48px;
      width: 200px;
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(15px);
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .music-panel h4 {
      margin: 0 0 12px 0;
      font-size: 12px;
      font-weight: 600;
      color: #181C1E;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .track-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
      border-bottom: 1px solid #E9ECEF;
      margin-bottom: 12px;
    }

    .track-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #28A745;
      animation: pulse 1.5s ease-in-out infinite;
    }

    .track-dot.paused {
      background: #DC3545;
      animation: none;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .track-name {
      font-size: 11px;
      color: #6C757D;
      text-transform: capitalize;
    }

    .volume-control {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .volume-control svg {
      width: 16px;
      height: 16px;
      fill: #6C757D;
      flex-shrink: 0;
    }

    .volume-slider {
      flex: 1;
      -webkit-appearance: none;
      appearance: none;
      height: 4px;
      border-radius: 2px;
      background: #E9ECEF;
      outline: none;
    }

    .volume-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #007BFF;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .volume-slider::-webkit-slider-thumb:hover {
      background: #0056B3;
    }

    .volume-slider::-moz-range-thumb {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #007BFF;
      cursor: pointer;
      border: none;
    }

    .mute-btn {
      margin-top: 8px;
      width: 100%;
      padding: 6px 12px;
      border: 1px solid #E9ECEF;
      border-radius: 6px;
      background: white;
      font-size: 11px;
      color: #6C757D;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .mute-btn:hover {
      background: #F8F9FA;
      border-color: #007BFF;
      color: #007BFF;
    }
  `;

  constructor() {
    super();
    this._isOpen = false;
    this._volume = settingsManager.getSetting('musicVolume') || 0.5;
    this._isMuted = !soundManager.getMusicEnabled();
    this._currentTrack = soundManager.getCurrentTrack() || 'calm';
    this._position = { x: 20, y: window.innerHeight - 80 };
    this._dragging = false;
    this._dragOffset = { x: 0, y: 0 };
    this._boundMouseMove = this._onMouseMove.bind(this);
    this._boundMouseUp = this._onMouseUp.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('mousemove', this._boundMouseMove);
    document.addEventListener('mouseup', this._boundMouseUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('mousemove', this._boundMouseMove);
    document.removeEventListener('mouseup', this._boundMouseUp);
  }

  _onMouseDown(e) {
    if (e.target.closest('.music-panel')) return;
    this._dragging = true;
    this._dragOffset = {
      x: e.clientX - this._position.x,
      y: e.clientY - this._position.y
    };
  }

  _onMouseMove(e) {
    if (!this._dragging) return;
    this._position = {
      x: e.clientX - this._dragOffset.x,
      y: e.clientY - this._dragOffset.y
    };
  }

  _onMouseUp() {
    this._dragging = false;
  }

  _togglePanel() {
    this._isOpen = !this._isOpen;
  }

  _onVolumeChange(e) {
    const value = parseFloat(e.target.value);
    this._volume = value;
    soundManager.setMusicVolume(value);
    settingsManager.updateSetting('musicVolume', value);
  }

  _toggleMute() {
    this._isMuted = !this._isMuted;
    soundManager.toggleMusic();
    if (!this._isMuted) {
      soundManager.startMusic(this._currentTrack);
    }
  }

  _getIconPath() {
    return this._isMuted
      ? 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'
      : 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z';
  }

  render() {
    return html`
      <style>
        :host {
          left: ${this._position.x}px;
          top: ${this._position.y}px;
        }
      </style>
      <div class="music-toggle ${this._isMuted ? 'muted' : 'active'}" @click=${this._togglePanel}>
        <svg viewBox="0 0 24 24">
          <path d="${this._getIconPath()}"/>
        </svg>
      </div>
      ${this._isOpen ? html`
        <div class="music-panel">
          <h4>Música Ambiental</h4>
          <div class="track-indicator">
            <div class="track-dot ${this._isMuted ? 'paused' : ''}"></div>
            <span class="track-name">${this._currentTrack}</span>
          </div>
          <div class="volume-control">
            <svg viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
            </svg>
            <input 
              type="range" 
              class="volume-slider" 
              min="0" 
              max="1" 
              step="0.1"
              .value=${this._volume}
              @input=${this._onVolumeChange}
            />
          </div>
          <button class="mute-btn" @click=${this._toggleMute}>
            ${this._isMuted ? 'Activar' : 'Silenciar'}
          </button>
        </div>
      ` : ''}
    `;
  }
}

customElements.define('music-controls', MusicControls);