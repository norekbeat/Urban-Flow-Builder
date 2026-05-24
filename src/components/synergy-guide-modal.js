import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';

export class SynergyGuideModal extends LitElement {
  static properties = {
    visible: { type: Boolean, reflect: true },
    _activeSection: { type: String, state: true }
  };

  static styles = css`
    :host {
      display: none;
      --residential: #F4A261;
      --park: #2A9D8F;
      --commercial: #264653;
      --industrial: #6C757D;
      --primary: #4361EE;
      --primary-hover: #3b51d4;
      --primary-light: #eef2ff;
      --secondary: #10b981;
      --secondary-light: #ecfdf5;
      --secondary-hover: #059669;
      --warning: #f59e0b;
      --warning-hover: #d97706;
      --warning-light: #fffbeb;
      --danger: #ef4444;
      --danger-light: #fef2f2;
      --neutral-50: #f8fafc;
      --neutral-100: #f1f5f9;
      --neutral-200: #e2e8f0;
      --neutral-300: #cbd5e1;
      --neutral-400: #94a3b8;
      --neutral-500: #64748b;
      --neutral-800: #1e293b;
      --bg-card: #ffffff;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --transition-fast: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
      --radius-sm: 6px;
      --radius-md: 8px;
      --radius-lg: 12px;
      --radius-xl: 16px;
    }

    :host([visible]) {
      position: fixed;
      inset: 0;
      z-index: 2500;
      pointer-events: auto;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-sans, 'Inter', -apple-system, BlinkMacSystemFont, sans-serif);
    }

    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px);
      z-index: 0;
      animation: overlayEnter 0.25s ease-out forwards;
    }

    @keyframes overlayEnter {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .panel {
      position: relative;
      background: var(--bg-card);
      border-radius: var(--radius-xl);
      width: 92%;
      max-width: 820px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
      border: 1px solid var(--neutral-200);
      z-index: 1;
      animation: panelEnter 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes panelEnter {
      from {
        opacity: 0;
        transform: scale(0.96) translateY(15px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .header {
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%);
      color: white;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-title {
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .header-title svg {
      width: 18px !important;
      height: 18px !important;
    }

    .close-btn {
      background: rgba(255, 255, 255, 0.15);
      border: none;
      border-radius: var(--radius-sm);
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: white;
      font-size: 18px;
      font-weight: bold;
      transition: background var(--transition-fast);
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    /* Tabs Navigation */
    .tabs-nav {
      display: flex;
      background: var(--neutral-100);
      border-bottom: 1px solid var(--neutral-200);
      overflow-x: auto;
      scrollbar-width: none;
    }

    .tabs-nav::-webkit-scrollbar {
      display: none;
    }

    .tab-btn {
      padding: 14px 20px;
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast) ease;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .tab-btn:hover {
      color: var(--text-main);
      background: rgba(0, 0, 0, 0.02);
    }

    .tab-btn.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
      background: var(--bg-card);
    }

    /* Content Area */
    .content-area {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      background: var(--bg-card);
    }

    .guide-section {
      display: none;
      animation: fadeIn 0.2s ease;
    }

    .guide-section.active {
      display: block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-main);
      margin: 0 0 4px 0;
    }

    .section-subtitle {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 20px;
    }

    /* Infographic Card styles */
    .infographic-card {
      background: var(--bg-card);
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-lg);
      padding: 16px;
      margin-bottom: 16px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .card-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0;
    }

    .card-badge-header {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--neutral-100);
      padding-bottom: 8px;
    }

    .panel-icon {
      font-size: 16px;
    }

    /* Grids */
    .grid-4 {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 16px;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 16px;
    }

    @media (max-width: 768px) {
      .grid-4 {
        grid-template-columns: repeat(2, 1fr);
      }
      .grid-2 {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 480px) {
      .grid-4 {
        grid-template-columns: 1fr;
      }
    }

    /* Zone Specific Cards */
    .zone-card {
      border-top: 4px solid var(--neutral-400);
      transition: transform var(--transition-fast) ease;
    }
    .zone-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
    }
    .zone-card.res { border-top-color: var(--residential); }
    .zone-card.com { border-top-color: var(--commercial); }
    .zone-card.ind { border-top-color: var(--industrial); }
    .zone-card.park { border-top-color: var(--park); }

    .zone-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .zone-icon-bg {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-sm);
      font-size: 14px;
    }
    .res-bg { background: rgba(244, 162, 97, 0.12); }
    .com-bg { background: rgba(38, 70, 83, 0.12); }
    .ind-bg { background: rgba(108, 117, 125, 0.12); }
    .park-bg { background: rgba(42, 157, 143, 0.12); }

    .zone-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-main);
      margin: 0;
    }

    .zone-desc {
      font-size: 11px;
      line-height: 1.45;
      color: var(--text-muted);
      margin: 0;
      flex-grow: 1;
    }

    .zone-stat {
      font-size: 10px;
      font-weight: 800;
      color: var(--text-main);
      background: var(--neutral-100);
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      text-align: center;
    }

    /* Diagram Area */
    .diagram-wrapper {
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-md);
      padding: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .diagram-wrapper svg {
      width: 100%;
      height: auto;
      max-height: 100%;
    }

    /* Steps timeline */
    .steps-flow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 8px;
    }

    .step-item {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      flex: 1;
    }

    .step-num {
      width: 18px;
      height: 18px;
      background: var(--primary);
      color: white;
      font-size: 10px;
      font-weight: 800;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .step-text {
      font-size: 10px;
      font-weight: 600;
      color: var(--text-main);
    }

    .step-arrow {
      color: var(--neutral-400);
      font-weight: bold;
    }

    @media (max-width: 600px) {
      .steps-flow {
        flex-direction: column;
        align-items: stretch;
      }
      .step-arrow {
        text-align: center;
        transform: rotate(90deg);
        margin: -4px 0;
      }
    }

    /* Levels */
    .upgrade-levels {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 6px;
    }

    .level-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-sm);
    }

    .level-badge {
      font-size: 10px;
      font-weight: 800;
      background: var(--neutral-300);
      color: var(--text-main);
      padding: 2px 6px;
      border-radius: var(--radius-sm);
    }

    .level-badge.primary {
      background: var(--primary-light);
      color: var(--primary);
    }

    .level-effect {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-main);
    }
  `;

  constructor() {
    super();
    this.visible = false;
    this._activeSection = 'basic';
  }

  _handleClose() {
    this.visible = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  render() {
    if (!this.visible) return html``;

    return html`
      <div class="overlay" @click=${this._handleClose}></div>
      <div class="panel">
        <div class="header">
          <div class="header-title">
            ${unsafeHTML(getIcon('help'))}
            <span>Guía de Sinergias y Combinaciones</span>
          </div>
          <button class="close-btn" @click=${this._handleClose}>×</button>
        </div>

        <div class="tabs-nav">
          <button class="tab-btn ${this._activeSection === 'basic' ? 'active' : ''}" @click=${() => this._activeSection = 'basic'}>
            📊 Zonas y RCI
          </button>
          <button class="tab-btn ${this._activeSection === 'vecindario' ? 'active' : ''}" @click=${() => this._activeSection = 'vecindario'}>
            🏘️ Vecindario
          </button>
          <button class="tab-btn ${this._activeSection === 'polucion' ? 'active' : ''}" @click=${() => this._activeSection = 'polucion'}>
            🛡️ Polución
          </button>
          <button class="tab-btn ${this._activeSection === 'empleos' ? 'active' : ''}" @click=${() => this._activeSection = 'empleos'}>
            👥 Empleo/Clientes
          </button>
          <button class="tab-btn ${this._activeSection === 'rareza' ? 'active' : ''}" @click=${() => this._activeSection = 'rareza'}>
            🥈 Rarezas/Bonus
          </button>
        </div>

        <div class="content-area">
          <!-- 1. ZONAS Y RCI -->
          <div class="guide-section ${this._activeSection === 'basic' ? 'active' : ''}">
            <h3 class="section-title">📊 Planificación de Zonas y RCI</h3>
            <p class="section-subtitle">Tu ciudad se compone de 4 zonas fundamentales. Gestiona su demanda para maximizar los impuestos.</p>
            
            <div class="grid-4">
              <!-- Residencial -->
              <div class="infographic-card zone-card res">
                <div class="zone-header">
                  <span class="zone-icon-bg res-bg">🏠</span>
                  <h4 class="zone-title">Residencial</h4>
                </div>
                <p class="zone-desc">Genera <strong>Habitantes</strong> que pagan impuestos. Es muy sensible a la contaminación industrial.</p>
                <div class="zone-stat">Base: $1.0 / hab</div>
              </div>
              
              <!-- Comercial -->
              <div class="infographic-card zone-card com">
                <div class="zone-header">
                  <span class="zone-icon-bg com-bg">🛍️</span>
                  <h4 class="zone-title">Comercial</h4>
                </div>
                <p class="zone-desc">Ofrece <strong>Trabajos</strong> y requiere clientes locales. Absorbe polución sin perder ingresos.</p>
                <div class="zone-stat">Base: $2.5 / trab</div>
              </div>
              
              <!-- Industrial -->
              <div class="infographic-card zone-card ind">
                <div class="zone-header">
                  <span class="zone-icon-bg ind-bg">🏭</span>
                  <h4 class="zone-title">Industrial</h4>
                </div>
                <p class="zone-desc">Proporciona <strong>Gran Empleo</strong> e impuestos elevados, pero emite polución a rango 2.</p>
                <div class="zone-stat">Base: $4.0 / trab</div>
              </div>
              
              <!-- Parques -->
              <div class="infographic-card zone-card park">
                <div class="zone-header">
                  <span class="zone-icon-bg park-bg">🌳</span>
                  <h4 class="zone-title">Parques</h4>
                </div>
                <p class="zone-desc">Aporta <strong>Felicidad</strong> global y proyecta un escudo protector (Oasis) a rango 1.</p>
                <div class="zone-stat">Felicidad y Escudo</div>
              </div>
            </div>

            <div class="infographic-card">
              <h4 class="card-title">📈 Multiplicador RCI (Demanda Municipal)</h4>
              <p class="zone-desc" style="margin-bottom: 8px;">Construir zonas que tienen alta demanda (indicada en el HUD superior) bonifica drásticamente tu recaudación de impuestos:</p>
              
              <div class="diagram-wrapper">
                <svg viewBox="0 0 500 120" width="100%" height="90">
                  <rect x="30" y="50" width="440" height="12" rx="6" fill="#e2e8f0"/>
                  <path d="M 30 56 A 6 6 0 0 1 36 50 L 150 50 L 150 62 L 36 62 A 6 6 0 0 1 30 56 Z" fill="#ef4444" opacity="0.15"/>
                  <path d="M 350 50 L 464 50 A 6 6 0 0 1 470 56 A 6 6 0 0 1 464 62 L 350 62 Z" fill="#10b981" opacity="0.15"/>
                  
                  <text x="90" y="32" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#ef4444">BAJA DEMANDA (0.7x)</text>
                  <text x="250" y="32" text-anchor="middle" font-family="Inter" font-size="10" font-weight="700" fill="#64748b">EQUILIBRIO (1.0x)</text>
                  <text x="410" y="32" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#10b981">ALTA DEMANDA (1.3x)</text>
                  
                  <circle cx="90" cy="56" r="5" fill="#ef4444"/>
                  <circle cx="250" cy="56" r="5" fill="#cbd5e1"/>
                  <circle cx="410" cy="56" r="5" fill="#10b981"/>
                  
                  <circle cx="390" cy="56" r="11" fill="#4361ee" stroke="#FFFFFF" stroke-width="2.5"/>
                  <path d="M 390 67 L 390 85" stroke="#4361ee" stroke-width="2" stroke-dasharray="3,3"/>
                  <rect x="340" y="85" width="100" height="20" rx="4" fill="#4361ee" />
                  <text x="390" y="99" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#FFFFFF">+30% Impuestos</text>
                </svg>
              </div>
              
              <div class="steps-flow">
                <div class="step-item">
                  <span class="step-num">1</span>
                  <span class="step-text">Observa el HUD superior</span>
                </div>
                <div class="step-arrow">➔</div>
                <div class="step-item">
                  <span class="step-num">2</span>
                  <span class="step-text">Coloca la zona demandada</span>
                </div>
                <div class="step-arrow">➔</div>
                <div class="step-item">
                  <span class="step-num">3</span>
                  <span class="step-text">Gana +30% de recaudación</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. EFECTO VECINDARIO -->
          <div class="guide-section ${this._activeSection === 'vecindario' ? 'active' : ''}">
            <h3 class="section-title">🏘️ El Efecto Vecindario (Bonificación Adyacente)</h3>
            <p class="section-subtitle">Las celdas del mismo tipo conectadas ortogonalmente comparten infraestructuras e incrementan sus retornos.</p>
            
            <div class="grid-2">
              <div class="infographic-card">
                <h4 class="card-title">🔗 Conexión en Red</h4>
                <p class="zone-desc" style="margin-bottom: 8px;">Cada celda adyacente del mismo tipo (arriba, abajo, izquierda, derecha) añade un <strong>+10% de impuestos</strong> a las demás, hasta un máximo de +50%.</p>
                
                <div class="diagram-wrapper">
                  <svg viewBox="0 0 420 120" width="100%" height="110">
                    <defs>
                      <marker id="arrow-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#cbd5e1"/>
                      </marker>
                    </defs>

                    <!-- Aislada -->
                    <g transform="translate(10, 10)">
                      <rect x="0" y="0" width="70" height="70" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-dasharray="2,2"/>
                      <rect x="15" y="15" width="40" height="40" rx="6" fill="#F4A261"/>
                      <text x="35" y="40" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="14" font-weight="800">R</text>
                      <text x="35" y="92" text-anchor="middle" font-family="Inter" font-size="10" font-weight="700" fill="#64748b">Aislado: +0%</text>
                    </g>

                    <path d="M 95 45 L 115 45" stroke="#94a3b8" stroke-width="2" marker-end="url(#arrow-head)"/>

                    <!-- 2 Celdas -->
                    <g transform="translate(135, 10)">
                      <rect x="0" y="0" width="70" height="70" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-dasharray="2,2"/>
                      <rect x="5" y="15" width="28" height="40" rx="4" fill="#F4A261"/>
                      <rect x="37" y="15" width="28" height="40" rx="4" fill="#F4A261"/>
                      <line x1="25" y1="35" x2="45" y2="35" stroke="#FFFFFF" stroke-width="3"/>
                      <text x="35" y="92" text-anchor="middle" font-family="Inter" font-size="10" font-weight="700" fill="#d97706">2 Celdas: +10%</text>
                    </g>

                    <path d="M 220 45 L 240 45" stroke="#94a3b8" stroke-width="2" marker-end="url(#arrow-head)"/>

                    <!-- Bloque 2x2 -->
                    <g transform="translate(260, 10)">
                      <rect x="0" y="0" width="70" height="70" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-dasharray="2,2"/>
                      <rect x="5" y="5" width="28" height="28" rx="4" fill="#F4A261"/>
                      <rect x="37" y="5" width="28" height="28" rx="4" fill="#F4A261"/>
                      <rect x="5" y="37" width="28" height="28" rx="4" fill="#F4A261"/>
                      <rect x="37" y="37" width="28" height="28" rx="4" fill="#F4A261"/>
                      <line x1="19" y1="19" x2="51" y2="19" stroke="#FFFFFF" stroke-width="2"/>
                      <line x1="19" y1="51" x2="51" y2="51" stroke="#FFFFFF" stroke-width="2"/>
                      <line x1="19" y1="19" x2="19" y2="51" stroke="#FFFFFF" stroke-width="2"/>
                      <line x1="51" y1="19" x2="51" y2="51" stroke="#FFFFFF" stroke-width="2"/>
                      <text x="35" y="92" text-anchor="middle" font-family="Inter" font-size="10" font-weight="700" fill="#d97706">Bloque: +30%</text>
                    </g>
                    
                    <!-- Límite 5+ -->
                    <g transform="translate(345, 10)">
                      <text x="35" y="38" text-anchor="middle" font-family="Inter" font-size="16" font-weight="800" fill="#10b981">+50%</text>
                      <text x="35" y="52" text-anchor="middle" font-family="Inter" font-size="8" font-weight="700" fill="#64748b">MÁXIMO</text>
                      <text x="35" y="92" text-anchor="middle" font-family="Inter" font-size="10" font-weight="700" fill="#10b981">5+ Celdas</text>
                    </g>
                  </svg>
                </div>
              </div>

              <div class="infographic-card">
                <h4 class="card-title">⚡ permanent Adjacency Upgrade</h4>
                <p class="zone-desc">Compra la mejora permanente <strong>"+Bonus Adyacencia"</strong> en el panel de Mejoras para multiplicar la fuerza de la vecindad:</p>
                
                <div class="upgrade-levels">
                  <div class="level-row">
                    <span class="level-badge">Nivel 0 (Base)</span>
                    <span class="level-effect">Efecto Vecindario x1.00</span>
                  </div>
                  <div class="level-row">
                    <span class="level-badge primary">Nivel 1</span>
                    <span class="level-effect">Efecto Vecindario x1.15 (+15%)</span>
                  </div>
                  <div class="level-row">
                    <span class="level-badge primary">Nivel 5</span>
                    <span class="level-effect">Efecto Vecindario x1.75 (+75%)</span>
                  </div>
                </div>
                <p style="font-size: 10px; margin: 4px 0 0 0; color: var(--text-muted);">*Desbloqueado al colocar al menos 50 cartas en la cuadrícula.</p>
              </div>
            </div>
          </div>

          <!-- 3. POLUCIÓN Y ESCUDOS -->
          <div class="guide-section ${this._activeSection === 'polucion' ? 'active' : ''}">
            <h3 class="section-title">🛡️ Polución y Protección Ambiental</h3>
            <p class="section-subtitle">Las fábricas impulsan tus ingresos pero dañan los vecindarios. Utiliza parques y amortiguadores para mitigarla.</p>
            
            <div class="infographic-card">
              <h4 class="card-title">⚙️ Radios de Contaminación y el Escudo Oasis Verde</h4>
              <p class="zone-desc" style="margin-bottom: 8px;">La industria contamina a rango Manhattan 2. La polución en celdas residenciales resta ingresos, pero los parques y tiendas comerciales ofrecen protección:</p>
              
              <div class="diagram-wrapper">
                <svg viewBox="0 0 600 230" width="100%" height="190">
                  <g transform="translate(10, 10)">
                    <!-- Industria (0,0) -->
                    <rect x="20" y="20" width="60" height="60" rx="8" fill="#6C757D" stroke="#475569" stroke-width="2"/>
                    <text x="50" y="56" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="20" font-weight="900">🏭</text>
                    <text x="50" y="95" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#475569">INDUSTRIA</text>

                    <!-- Pollution emission visual rings -->
                    <circle cx="50" cy="50" r="50" stroke="#ef4444" stroke-width="2" stroke-dasharray="3,3" fill="none" opacity="0.7"/>
                    <circle cx="50" cy="50" r="105" stroke="#f87171" stroke-width="1.5" stroke-dasharray="5,5" fill="none" opacity="0.4"/>

                    <!-- Commercial (1,0) Buffer -->
                    <rect x="140" y="20" width="60" height="60" rx="8" fill="#264653" stroke="#1e293b" stroke-width="2"/>
                    <text x="170" y="56" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="20" font-weight="900">🛍️</text>
                    <text x="170" y="95" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#264653">COMERCIAL</text>
                    <rect x="120" y="110" width="100" height="20" rx="4" fill="#eff6ff" stroke="#3b82f6" stroke-width="0.5"/>
                    <text x="170" y="123" text-anchor="middle" font-family="Inter" font-size="8.5" font-weight="800" fill="#2563eb">Amortigua (0% Daño)</text>

                    <!-- Safe Res (2,0) -->
                    <rect x="260" y="20" width="60" height="60" rx="8" fill="#F4A261" stroke="#d97706" stroke-width="2"/>
                    <text x="290" y="56" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="20" font-weight="900">🏠</text>
                    <text x="290" y="95" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#d97706">RESIDENCIAL</text>
                    <rect x="240" y="110" width="100" height="20" rx="4" fill="#ecfdf5" stroke="#10b981" stroke-width="0.5"/>
                    <text x="290" y="123" text-anchor="middle" font-family="Inter" font-size="8.5" font-weight="800" fill="#059669">A Salvo: x1.00</text>

                    <line x1="80" y1="50" x2="140" y2="50" stroke="#ef4444" stroke-width="2"/>
                    <line x1="200" y1="50" x2="260" y2="50" stroke="#10b981" stroke-width="2"/>

                    <!-- Separator line -->
                    <line x1="370" y1="5" x2="370" y2="160" stroke="#cbd5e1" stroke-width="1"/>

                    <!-- Directly polluted Res vs Park Protected -->
                    <!-- Polluted Res (no buffer) -->
                    <g transform="translate(390, 0)">
                      <rect x="10" y="10" width="50" height="50" rx="6" fill="#F4A261" stroke="#d97706" stroke-width="1.5"/>
                      <rect x="10" y="10" width="50" height="50" rx="6" fill="#ef4444" opacity="0.3"/>
                      <text x="35" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="16" font-weight="900">🏠</text>
                      <text x="35" y="74" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#d97706">SIN BUFFER</text>
                      <text x="35" y="88" text-anchor="middle" font-family="Inter" font-size="9" font-weight="900" fill="#ef4444">Daño: -25%</text>
                    </g>

                    <!-- Park Shield (Oasis Verde) -->
                    <g transform="translate(390, 100)">
                      <rect x="10" y="10" width="50" height="50" rx="6" fill="#F4A261" stroke="#d97706" stroke-width="1.5"/>
                      <circle cx="35" cy="35" r="12" fill="#10b981" opacity="0.25"/>
                      <text x="35" y="39" text-anchor="middle" font-family="Inter" font-size="12">🛡️</text>
                      <text x="35" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="16" font-weight="900" opacity="0.2">🏠</text>

                      <rect x="75" y="10" width="50" height="50" rx="6" fill="#2A9D8F" stroke="#0F766E" stroke-width="1.5"/>
                      <text x="100" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Inter" font-size="16" font-weight="900">🌳</text>
                      
                      <circle cx="100" cy="35" r="50" stroke="#10b981" stroke-width="1.5" stroke-dasharray="2,2" fill="none" opacity="0.6"/>

                      <text x="75" y="74" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#059669">CON PARQUE</text>
                      <text x="75" y="88" text-anchor="middle" font-family="Inter" font-size="9" font-weight="900" fill="#059669">Protegido: x1.00</text>
                    </g>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <!-- 4. EMPLEO Y CLIENTES -->
          <div class="guide-section ${this._activeSection === 'empleos' ? 'active' : ''}">
            <h3 class="section-title">👥 Relaciones de Empleo y Clientes</h3>
            <p class="section-subtitle">Las zonas de tu metrópolis dependen unas de otras para operar a pleno rendimiento.</p>
            
            <div class="grid-2">
              <!-- Empleo -->
              <div class="infographic-card">
                <div class="card-badge-header">
                  <span class="panel-icon">👥</span>
                  <h4 class="card-title">1. Asignación de Empleados</h4>
                </div>
                <p class="zone-desc">Las zonas Comerciales e Industriales requieren trabajadores municipales asignados para generar impuestos. Los desempleados se reparten equitativamente.</p>
                
                <div class="diagram-wrapper">
                  <svg viewBox="0 0 280 120" width="100%" height="95">
                    <rect x="10" y="15" width="65" height="30" rx="4" fill="#eef2ff" stroke="#4361ee" stroke-width="1"/>
                    <text x="42" y="33" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#4361ee">Habitantes</text>
                    
                    <path d="M 85 30 L 110 30" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow-head)"/>

                    <rect x="120" y="15" width="65" height="30" rx="4" fill="#1e293b"/>
                    <text x="152" y="33" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#FFFFFF">Trabajo C/I</text>

                    <rect x="10" y="65" width="175" height="8" rx="4" fill="#e2e8f0"/>
                    <rect x="10" y="65" width="130" height="8" rx="4" fill="#10b981"/>
                    <text x="10" y="58" font-family="Inter" font-size="8.5" font-weight="800" fill="#64748b">Ocupación: 75% puestos ocupados</text>
                    <text x="195" y="72" font-family="Inter" font-size="11" font-weight="900" fill="#10b981">x0.75 Recaudación</text>

                    <rect x="10" y="87" width="260" height="22" rx="4" fill="#fef2f2" stroke="#ef4444" stroke-width="0.5"/>
                    <text x="140" y="101" text-anchor="middle" font-family="Inter" font-size="8.5" font-weight="900" fill="#ef4444">⚠️ Si hay 0 empleados, la celda recauda $0.</text>
                  </svg>
                </div>
              </div>

              <!-- Clientes -->
              <div class="infographic-card">
                <div class="card-badge-header">
                  <span class="panel-icon">🛍️</span>
                  <h4 class="card-title">2. Consumo de Clientes</h4>
                </div>
                <p class="zone-desc">Las tiendas comerciales requieren consumidores. Para rendir al 100%, tu población debe ser al menos <strong>3 veces mayor</strong> que tus celdas comerciales.</p>
                
                <div class="diagram-wrapper">
                  <svg viewBox="0 0 280 120" width="100%" height="95">
                    <rect x="10" y="12" width="260" height="22" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="2,2"/>
                    <text x="140" y="26" text-anchor="middle" font-family="Inter" font-size="9" font-weight="900" fill="#0f172a">REGLA: 3 Ciudadanos por Celda Comercial</text>
                    
                    <g transform="translate(10, 44)">
                      <rect x="0" y="0" width="85" height="30" rx="4" fill="#F4A261" opacity="0.2"/>
                      <text x="42" y="18" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#d97706">Habitantes</text>
                      
                      <text x="110" y="20" text-anchor="middle" font-family="Inter" font-size="12" font-weight="900" fill="#94a3b8">≥</text>
                      
                      <rect x="130" y="0" width="130" height="30" rx="4" fill="#264653" opacity="0.2"/>
                      <text x="195" y="18" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#264653">3 x Celdas Comerciales</text>
                    </g>

                    <rect x="10" y="87" width="260" height="22" rx="4" fill="#fffbeb" stroke="#f59e0b" stroke-width="0.5"/>
                    <text x="140" y="101" text-anchor="middle" font-family="Inter" font-size="8.5" font-weight="900" fill="#d97706">Baja población = Ventas bajan al 50% (mín).</text>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 5. RAREZAS Y BONUS -->
          <div class="guide-section ${this._activeSection === 'rareza' ? 'active' : ''}">
            <h3 class="section-title">🥈 Cuadrantes de Bonus y Rarity</h3>
            <p class="section-subtitle">Desbloquea multiplicadores masivos de impuestos combinando la suerte y la planificación espacial.</p>
            
            <div class="grid-2">
              <!-- Variantes de Cartas -->
              <div class="infographic-card">
                <h4 class="card-title">✨ 1. Variantes de Carta al Comprar</h4>
                <p class="zone-desc">Al comprar cartas, tienen probabilidades de recibir refinamientos metálicos con bonus pasivos permanentes de impuestos:</p>
                
                <div class="diagram-wrapper">
                  <svg viewBox="0 0 320 90" width="100%" height="90">
                    <!-- Normal -->
                    <g transform="translate(10, 5)">
                      <rect x="0" y="0" width="80" height="65" rx="6" fill="#FFFFFF" stroke="#cbd5e1" stroke-width="1.5"/>
                      <rect x="0" y="0" width="80" height="12" rx="6" fill="#64748b" opacity="0.1"/>
                      <text x="40" y="9" text-anchor="middle" font-family="Inter" font-size="7" font-weight="900" fill="#475569">NORMAL (70%)</text>
                      <circle cx="40" cy="32" r="11" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
                      <text x="40" y="36" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#475569">1.0x</text>
                      <text x="40" y="55" text-anchor="middle" font-family="Inter" font-size="7" font-weight="800" fill="#94a3b8">Base</text>
                    </g>

                    <!-- Plata -->
                    <g transform="translate(110, 5)">
                      <rect x="0" y="0" width="80" height="65" rx="6" fill="#FFFFFF" stroke="#94a3b8" stroke-width="2"/>
                      <rect x="0" y="0" width="80" height="12" rx="6" fill="#cbd5e1"/>
                      <text x="40" y="9" text-anchor="middle" font-family="Inter" font-size="7" font-weight="900" fill="#1e293b">PLATA (25%)</text>
                      <circle cx="40" cy="32" r="11" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
                      <text x="40" y="36" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#1e293b">1.10x</text>
                      <text x="40" y="55" text-anchor="middle" font-family="Inter" font-size="7" font-weight="800" fill="#3b82f6">+10% Impuestos</text>
                    </g>

                    <!-- Oro -->
                    <g transform="translate(210, 5)">
                      <rect x="0" y="0" width="80" height="65" rx="6" fill="#FFFFFF" stroke="#f59e0b" stroke-width="2"/>
                      <rect x="0" y="0" width="80" height="12" rx="6" fill="#fffbeb"/>
                      <text x="40" y="9" text-anchor="middle" font-family="Inter" font-size="7" font-weight="900" fill="#d97706">ORO (5%)</text>
                      <circle cx="40" cy="32" r="11" fill="#fffbeb" stroke="#f59e0b" stroke-width="1"/>
                      <text x="40" y="36" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" fill="#d97706">1.25x</text>
                      <text x="40" y="55" text-anchor="middle" font-family="Inter" font-size="7" font-weight="800" fill="#d97706">+25% Impuestos</text>
                    </g>
                  </svg>
                </div>
              </div>

              <!-- Cuadrante de Bonus -->
              <div class="infographic-card">
                <h4 class="card-title">⭐ 2. Cuadrante Especial</h4>
                <p class="zone-desc">Las cartas Épicas y Legendarias vienen con una celda marcada con una estrella. ¡Construye sobre ella para activar bonus masivos!</p>
                
                <div class="diagram-wrapper">
                  <svg viewBox="0 0 280 100" width="100%" height="95">
                    <g transform="translate(10, 5)">
                      <rect x="0" y="0" width="80" height="80" rx="8" fill="#FFFFFF" stroke="#cbd5e1" stroke-width="1.5"/>
                      <line x1="40" y1="0" x2="40" y2="80" stroke="#cbd5e1" stroke-width="1"/>
                      <line x1="0" y1="40" x2="80" y2="40" stroke="#cbd5e1" stroke-width="1"/>
                      
                      <rect x="41" y="1" width="38" height="38" rx="4" fill="#fffbeb" stroke="#f59e0b" stroke-width="1" stroke-dasharray="2,2"/>
                      <text x="60" y="26" text-anchor="middle" font-size="16">⭐</text>
                    </g>

                    <g transform="translate(110, 10)">
                      <rect x="0" y="0" width="150" height="18" rx="4" fill="#ecfdf5"/>
                      <text x="10" y="12" font-family="Inter" font-size="9.5" font-weight="800" fill="#059669">💰 Impuestos x2 Duplicados</text>

                      <rect x="0" y="24" width="150" height="18" rx="4" fill="#eff6ff"/>
                      <text x="10" y="36" font-family="Inter" font-size="9.5" font-weight="800" fill="#2563eb">🏠 +50% Hab (10 ➔ 15)</text>

                      <rect x="0" y="48" width="150" height="18" rx="4" fill="#eef2ff"/>
                      <text x="10" y="60" font-family="Inter" font-size="9.5" font-weight="800" fill="#4361ee">💼 +50% Empleos (4 ➔ 6)</text>
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    `;
  }
}

customElements.define('synergy-guide-modal', SynergyGuideModal);
