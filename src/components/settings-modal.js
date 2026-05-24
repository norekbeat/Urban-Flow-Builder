import { LitElement, html, css } from 'lit';
import { settingsManager } from '../game/SettingsManager.js';
import { soundManager } from '../game/SoundManager.js';

export class SettingsModal extends LitElement {
  static properties = {
    _isOpen: { type: Boolean, state: true },
    _musicVolume: { type: Number, state: true },
    _soundVolume: { type: Number, state: true },
    _musicEnabled: { type: Boolean, state: true },
    _showQuickTips: { type: Boolean, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 2000;
      display: none;
      align-items: center;
      justify-content: center;
    }

    :host([open]) {
      display: flex;
    }

    .modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
    }

    .modal {
      position: relative;
      background: white;
      border-radius: 16px;
      padding: 24px;
      width: 360px;
      max-width: 90vw;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: modalEnter 0.3s ease;
    }

    @keyframes modalEnter {
      from {
        opacity: 0;
        transform: scale(0.95) translateY(20px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .modal-title {
      font-size: 18px;
      font-weight: 700;
      color: #181C1E;
      margin: 0;
    }

    .close-btn {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background: #F8F9FA;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .close-btn:hover {
      background: #E9ECEF;
    }

    .close-btn svg {
      width: 16px;
      height: 16px;
      fill: #6C757D;
    }

    .setting-group {
      margin-bottom: 20px;
    }

    .setting-label {
      font-size: 12px;
      font-weight: 600;
      color: #6C757D;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 0;
    }

    .setting-name {
      font-size: 14px;
      color: #181C1E;
    }

    .slider-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .slider {
      width: 100px;
      -webkit-appearance: none;
      appearance: none;
      height: 4px;
      border-radius: 2px;
      background: #E9ECEF;
      outline: none;
    }

    .slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #007BFF;
      cursor: pointer;
    }

    .slider-value {
      font-size: 12px;
      color: #6C757D;
      min-width: 30px;
      text-align: right;
    }

    .toggle {
      position: relative;
      width: 44px;
      height: 24px;
      background: #E9ECEF;
      border-radius: 12px;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .toggle.active {
      background: #28A745;
    }

    .toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      background: white;
      border-radius: 50%;
      transition: transform 0.2s ease;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .toggle.active::after {
      transform: translateX(20px);
    }

    .action-btn {
      width: 100%;
      padding: 10px 16px;
      border: 1px solid #E9ECEF;
      border-radius: 8px;
      background: white;
      font-size: 13px;
      color: #6C757D;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-top: 8px;
    }

    .action-btn:hover {
      background: #F8F9FA;
      border-color: #007BFF;
      color: #007BFF;
    }

    .action-btn.danger {
      border-color: #DC3545;
      color: #DC3545;
    }

    .action-btn.danger:hover {
      background: #DC3545;
      color: white;
    }

    .about-section {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid #E9ECEF;
      text-align: center;
    }

    .about-text {
      font-size: 11px;
      color: #ADB5BD;
      margin: 4px 0;
    }
  `;

  constructor() {
    super();
    this._loadSettings();
    this._boundKeydownHandler = this._onKeydown.bind(this);
  }

  _loadSettings() {
    this._musicVolume = settingsManager.getSetting('musicVolume') || 0.5;
    this._soundVolume = settingsManager.getSetting('soundVolume') || 0.7;
    this._musicEnabled = settingsManager.getSetting('musicEnabled');
    this._showQuickTips = settingsManager.getSetting('showQuickTips');
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('keydown', this._boundKeydownHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this._boundKeydownHandler);
  }

  _onKeydown(e) {
    if (e.key === 'Escape') this._close();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'open') {
      this._isOpen = newVal !== null;
      if (newVal !== null) {
        this._loadSettings();
      }
    }
  }

  static get observedAttributes() {
    return ['open'];
  }

  _close() {
    this.removeAttribute('open');
    this.dispatchEvent(new CustomEvent('close'));
  }

  _onBackdropClick(e) {
    if (e.target === e.currentTarget) {
      this._close();
    }
  }

  _onMusicVolumeChange(e) {
    const value = parseFloat(e.target.value);
    this._musicVolume = value;
    soundManager.setMusicVolume(value);
    settingsManager.updateSetting('musicVolume', value);
  }

  _onSoundVolumeChange(e) {
    const value = parseFloat(e.target.value);
    this._soundVolume = value;
    soundManager.setVolume(value);
    settingsManager.updateSetting('soundVolume', value);
  }

  _onMusicToggle() {
    this._musicEnabled = !this._musicEnabled;
    settingsManager.updateSetting('musicEnabled', this._musicEnabled);
    if (this._musicEnabled) {
      soundManager.toggleMusic();
    }
  }

  _onTipsToggle() {
    this._showQuickTips = !this._showQuickTips;
    settingsManager.updateSetting('showQuickTips', this._showQuickTips);
  }

  _resetTutorial() {
    settingsManager.resetTutorial();
    window.dispatchEvent(new CustomEvent('reset-tutorial'));
  }

  _returnToMenu() {
    this._close();
    window.dispatchEvent(new CustomEvent('return-to-menu'));
  }

  _confirmReset() {
    if (confirm('¿Estás seguro de que quieres reiniciar todo el progreso? Esto no se puede deshacer.')) {
      window.dispatchEvent(new CustomEvent('full-reset'));
    }
  }

  render() {
    if (!this._isOpen) return html``;

    return html`
      <div class="modal-backdrop" @click=${this._onBackdropClick}>
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title">Configuración</h3>
            <button class="close-btn" @click=${this._close}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>

          <div class="setting-group">
            <div class="setting-label">Audio</div>
            <div class="setting-row">
              <span class="setting-name">Música</span>
              <div class="slider-container">
                <input type="range" class="slider" min="0" max="1" step="0.1" 
                  .value=${this._musicVolume} @input=${this._onMusicVolumeChange}>
                <span class="slider-value">${Math.round(this._musicVolume * 100)}%</span>
              </div>
            </div>
            <div class="setting-row">
              <span class="setting-name">Efectos de Sonido</span>
              <div class="slider-container">
                <input type="range" class="slider" min="0" max="1" step="0.1" 
                  .value=${this._soundVolume} @input=${this._onSoundVolumeChange}>
                <span class="slider-value">${Math.round(this._soundVolume * 100)}%</span>
              </div>
            </div>
            <div class="setting-row">
              <span class="setting-name">Música Activada</span>
              <div class="toggle ${this._musicEnabled ? 'active' : ''}" @click=${this._onMusicToggle}></div>
            </div>
          </div>

          <div class="setting-group">
            <div class="setting-label">Interfaz</div>
            <div class="setting-row">
              <span class="setting-name">Mostrar Consejos Rápidos</span>
              <div class="toggle ${this._showQuickTips ? 'active' : ''}" @click=${this._onTipsToggle}></div>
            </div>
          </div>

          <div class="setting-group">
            <div class="setting-label">Partida</div>
            <button class="action-btn" @click=${this._returnToMenu} style="background-color: #4361ee; color: white; border: none; font-weight: bold; font-family: inherit;">💾 GUARDAR Y SALIR AL MENÚ</button>
            <button class="action-btn" @click=${this._resetTutorial}>Reiniciar Tutorial</button>
            <button class="action-btn danger" @click=${this._confirmReset}>Reiniciar Todo el Progreso</button>
          </div>

          <div class="about-section">
            <p class="about-text">CityBuilder Incremental v1.0</p>
            <p class="about-text">Un juego incremental de construcción de ciudades</p>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('settings-modal', SettingsModal);