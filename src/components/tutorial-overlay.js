import { LitElement, html, css } from 'lit';
import { settingsManager } from '../game/SettingsManager.js';
import { soundManager } from '../game/SoundManager.js';

export class TutorialOverlay extends LitElement {
  static properties = {
    _currentStep: { type: Number, state: true },
    _isVisible: { type: Boolean, state: true },
    _targetElement: { type: String, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1000;
      pointer-events: none;
    }

    .tutorial-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      pointer-events: auto;
    }

    .tutorial-highlight {
      position: absolute;
      border: 3px solid #F59E0B;
      border-radius: 12px;
      box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.3);
      pointer-events: none;
      transition: all 0.3s ease;
    }

    .tutorial-tooltip {
      position: absolute;
      background: white;
      border-radius: 12px;
      padding: 16px 20px;
      max-width: 280px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      pointer-events: auto;
      animation: tooltipEnter 0.3s ease;
    }

    @keyframes tooltipEnter {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .tutorial-tooltip::before {
      content: '';
      position: absolute;
      width: 12px;
      height: 12px;
      background: white;
      transform: rotate(45deg);
    }

    .tutorial-tooltip.top::before {
      bottom: -6px;
      left: 50%;
      margin-left: -6px;
    }

    .tutorial-tooltip.bottom::before {
      top: -6px;
      left: 50%;
      margin-left: -6px;
    }

    .tutorial-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: #F59E0B;
      color: white;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 700;
      margin-right: 8px;
    }

    .tutorial-text {
      font-size: 14px;
      color: #181C1E;
      line-height: 1.5;
      margin: 0 0 12px 0;
    }

    .tutorial-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .tutorial-btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }

    .tutorial-btn.primary {
      background: #F59E0B;
      color: white;
    }

    .tutorial-btn.primary:hover {
      background: #D97706;
    }

    .tutorial-btn.secondary {
      background: #E9ECEF;
      color: #6C757D;
    }

    .tutorial-btn.secondary:hover {
      background: #DEE2E6;
    }

    .skip-btn {
      background: none;
      border: none;
      color: #6C757D;
      font-size: 11px;
      cursor: pointer;
      padding: 4px 8px;
    }

    .skip-btn:hover {
      color: #181C1E;
      text-decoration: underline;
    }

    .tutorial-arrow {
      position: absolute;
      width: 0;
      height: 0;
      border-left: 10px solid transparent;
      border-right: 10px solid transparent;
      border-bottom: 15px solid #F59E0B;
      animation: arrowBounce 1s ease-in-out infinite;
    }

    @keyframes arrowBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(8px); }
    }
  `;

  constructor() {
    super();
    this._steps = [
      { text: "¡Bienvenido a CityBuilder! Haz clic en la tienda para comprar tu primera carta", target: 'shop-panel' },
      { text: "Arrastra la carta desde tu mano al grid para colocarla", target: '.hand-area' },
      { text: "Haz clic en las cartas de tu mano para rotarlas antes de colocarlas", target: '.hand-area' },
      { text: "Observa cómo crece tu dinero por impuestos cada 10 segundos", target: 'resource-bar' },
      { text: "Construye zonas residenciales (naranja) para atraer ciudadanos", target: 'grid-view' },
      { text: "Los ciudadanos necesitan trabajo - construye comercio (azul) e industria (gris)", target: 'grid-view' },
      { text: "Los parques (verde) hacen felices a los ciudadanos y atraen más gente", target: 'grid-view' },
      { text: "Mejora tu ciudad con el panel de mejoras a la derecha", target: '.side-panel' },
      { text: "Completa logros desde el panel de estadísticas", target: '.side-panel' },
      { text: "¡Haz prestigio para obtener un multiplicador permanente!", target: 'stats-panel' }
    ];
    this._currentStep = settingsManager.getSetting('tutorialStep') || 0;
    this._isVisible = !settingsManager.getSetting('tutorialCompleted');
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('resize', () => this.requestUpdate());
  }

  _nextStep() {
    if (this._currentStep < this._steps.length - 1) {
      this._currentStep++;
      settingsManager.updateSetting('tutorialStep', this._currentStep);
    } else {
      this._completeTutorial();
    }
  }

  _prevStep() {
    if (this._currentStep > 0) {
      this._currentStep--;
      settingsManager.updateSetting('tutorialStep', this._currentStep);
    }
  }

  _completeTutorial() {
    settingsManager.completeTutorial();
    this._isVisible = false;
    window.dispatchEvent(new CustomEvent('tutorial-complete'));
  }

  _skipTutorial() {
    this._completeTutorial();
  }

  _querySelectorShadow(root, selector) {
    if (!root) return null;
    
    try {
      const found = root.querySelector(selector);
      if (found) return found;
    } catch (e) {}

    const elements = root.querySelectorAll('*');
    for (const el of elements) {
      if (el.shadowRoot) {
        const found = this._querySelectorShadow(el.shadowRoot, selector);
        if (found) return found;
      }
    }
    return null;
  }

  _getTargetRect() {
    const target = this._steps[this._currentStep]?.target;
    if (!target) return { x: 0, y: 0, width: 0, height: 0 };

    const element = this._querySelectorShadow(this.getRootNode(), target);
    
    if (element) {
      const rect = element.getBoundingClientRect();
      return { 
        x: rect.left - 10, 
        y: rect.top - 10, 
        width: rect.width + 20, 
        height: rect.height + 20 
      };
    }
    
    return { x: 100, y: 100, width: 200, height: 100 };
  }

  render() {
    if (!this._isVisible) return html``;

    const step = this._steps[this._currentStep];
    if (!step) return html``;

    const rect = this._getTargetRect();
    const isLastStep = this._currentStep === this._steps.length - 1;

    return html`
      <div class="tutorial-backdrop"></div>
      <div class="tutorial-highlight" style="left: ${rect.x}px; top: ${rect.y}px; width: ${rect.width}px; height: ${rect.height}px;"></div>
      <div class="tutorial-tooltip" style="left: ${rect.x + rect.width/2}px; top: ${rect.y + rect.height + 20}px; transform: translateX(-50%);">
        <p class="tutorial-text">
          <span class="tutorial-number">${this._currentStep + 1}</span>
          ${step.text}
        </p>
        <div class="tutorial-nav">
          <button class="tutorial-btn secondary" @click=${this._prevStep} ?disabled=${this._currentStep === 0}>
            Atrás
          </button>
          <button class="skip-btn" @click=${this._skipTutorial}>Saltar tutorial</button>
          <button class="tutorial-btn primary" @click=${this._nextStep}>
            ${isLastStep ? 'Terminar' : 'Siguiente'}
          </button>
        </div>
      </div>
    `;
  }
}

customElements.define('tutorial-overlay', TutorialOverlay);