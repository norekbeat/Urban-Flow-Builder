import { LitElement, html, css } from 'lit';
import { drawCell as drawCityCell } from '../game/CityRenderer.js';

/**
 * scratch-card-overlay
 *
 * Flow:
 *   1. Parent sets .card and calls show(shopButtonRect)
 *   2. Card flies from shop button to center (CSS animation)
 *   3. Silver scratch layer appears
 *   4. User scratches with mouse/touch → reveals city zones below
 *   5. At 65% revealed → auto-reveal + win burst + dispatch 'scratch-complete'
 *   6. Card shrinks to hand area
 */
export class ScratchCardOverlay extends LitElement {
  static properties = {
    card: { type: Object },
    upgrades: { type: Object, hasChanged: () => true },
    _phase: { type: String, state: true },
    _progress: { type: Number, state: true },
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 3000;
      pointer-events: none;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0);
      transition: background 0.4s ease;
    }
    .backdrop.active {
      background: rgba(0, 0, 0, 0.82);
      pointer-events: all;
    }

    .card-wrapper {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      pointer-events: none;
      transform-origin: center center;
    }

    .card-wrapper.fly-in {
      animation: flyIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .card-wrapper.scratching {
      pointer-events: all;
    }
    .card-wrapper.fly-out {
      animation: flyOut 0.5s cubic-bezier(0.55, 0, 1, 0.45) forwards;
    }

    @keyframes flyIn {
      0%   { transform: translate(var(--start-x), var(--start-y)) scale(0.2) rotate(-6deg); opacity: 0; }
      60%  { transform: translate(0, 0) scale(1.08) rotate(1.5deg); opacity: 1; }
      100% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; }
    }

    @keyframes flyOut {
      0%   { transform: translate(0, 0) scale(1); opacity: 1; }
      100% { transform: translate(var(--end-x), var(--end-y)) scale(0.15) rotate(4deg); opacity: 0; }
    }

    .scratch-canvas-wrap {
      position: relative;
      width: 350px;
      height: 350px;
      border-radius: 16px;
      overflow: hidden;
      box-shadow:
        0 0 0 4px rgba(255,255,255,0.12),
        0 0 60px rgba(255,215,0,0.25),
        0 24px 64px rgba(0,0,0,0.6);
    }

    /* City zones canvas – bottom layer */
    #city-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Scratch mask canvas – top layer */
    #scratch-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      cursor: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><circle cx='16' cy='16' r='14' fill='rgba(255,200,0,0.6)' stroke='white' stroke-width='2'/></svg>") 16 16, crosshair;
    }

    .hint-text {
      color: rgba(255, 255, 255, 0.85);
      font-family: 'Inter', sans-serif;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-shadow: 0 2px 8px rgba(0,0,0,0.5);
      text-align: center;
      pointer-events: none;
    }

    .progress-bar-wrap {
      width: 350px;
      height: 6px;
      background: rgba(255,255,255,0.15);
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #ffd700, #ff8c00);
      border-radius: 3px;
      transition: width 0.1s ease;
    }

    /* Win burst particles */
    .burst-particle {
      position: absolute;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      animation: burstFly 0.9s ease-out forwards;
      pointer-events: none;
    }

    @keyframes burstFly {
      0%   { transform: translate(0,0) scale(1); opacity: 1; }
      100% { transform: translate(var(--bx), var(--by)) scale(0); opacity: 0; }
    }

    .win-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-family: 'Inter', sans-serif;
      font-size: 52px;
      font-weight: 900;
      color: #ffd700;
      text-shadow:
        0 0 20px rgba(255,215,0,0.9),
        0 4px 12px rgba(0,0,0,0.5);
      animation: winPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      pointer-events: none;
      white-space: nowrap;
    }

    @keyframes winPop {
      0%   { transform: translate(-50%, -50%) scale(0) rotate(-8deg); opacity: 0; }
      70%  { transform: translate(-50%, -50%) scale(1.15) rotate(2deg); opacity: 1; }
      100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); opacity: 1; }
    }

    .win-text.fade-out {
      animation: winFade 0.3s ease-in forwards;
    }
    @keyframes winFade {
      to { opacity: 0; transform: translate(-50%, -60%) scale(0.8); }
    }

    .tier-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 800;
      color: white;
      text-transform: uppercase;
      letter-spacing: 1px;
      z-index: 10;
      pointer-events: none;
    }
    .tier-common    { background: #9CA3AF; }
    .tier-uncommon  { background: #10B981; }
    .tier-rare      { background: #3B82F6; }
    .tier-epic      { background: #8B5CF6; }
    .tier-legendary { background: linear-gradient(135deg, #F59E0B, #EF4444); box-shadow: 0 0 12px rgba(245,158,11,0.6); }
  `;

  constructor() {
    super();
    this.card = null;
    this.upgrades = {};
    this._phase = 'hidden';
    this._progress = 0;
    this._startRect = null;
    this._endRect = null;
    this._isScratching = false;
    this._scratchCtx = null;
    this._revealed = false;
    this._particles = [];
  }

  // Public API called by parent
  show(shopButtonRect) {
    this._startRect = shopButtonRect;
    this._phase = 'fly-in';
    this._progress = 0;
    this._revealed = false;
    this.requestUpdate();
    setTimeout(() => this._startScratchPhase(), 580);
  }

  _startScratchPhase() {
    this._phase = 'scratching';
    this.requestUpdate();
    requestAnimationFrame(() => this._initCanvases());
  }

  _initCanvases() {
    const wrap = this.shadowRoot?.querySelector('.scratch-canvas-wrap');
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;

    // City canvas (bottom)
    const cityCanvas = this.shadowRoot.querySelector('#city-canvas');
    cityCanvas.width = w; cityCanvas.height = h;
    const cCtx = cityCanvas.getContext('2d');
    this._drawCityGrid(cCtx, w, h);

    // Scratch mask (top)
    const scratchCanvas = this.shadowRoot.querySelector('#scratch-canvas');
    scratchCanvas.width = w; scratchCanvas.height = h;
    const sCtx = scratchCanvas.getContext('2d');
    this._scratchCtx = sCtx;
    this._drawScratchMask(sCtx, w, h);
  }

  _drawCityGrid(ctx, w, h) {
    if (!this.card) return;
    const quads = this.card.quadrants || [];
    const cellW = w / 2, cellH = h / 2;
    const positions = [[0,0],[1,0],[0,1],[1,1]];
    quads.forEach((q, i) => {
      const [col, row] = positions[i];
      const sx = col * cellW, sy = row * cellH;
      const seed = (this.card.id?.charCodeAt(0) || 42) + i * 97;
      drawCityCell(ctx, sx, sy, q.type, seed & 0xffff, (seed >> 8) & 0xffff, cellW);
    });
    // Grid lines between quadrants
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w/2, 0); ctx.lineTo(w/2, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, h/2); ctx.lineTo(w, h/2); ctx.stroke();
  }

  _drawScratchMask(ctx, w, h) {
    // Silver/metallic gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0,   '#B0B8C0');
    grad.addColorStop(0.3, '#D8DDE2');
    grad.addColorStop(0.6, '#A8B0B8');
    grad.addColorStop(1,   '#C8CFD6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Noise texture simulation via small random rects
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 800; i++) {
      ctx.fillRect(Math.random()*w, Math.random()*h, Math.random()*4+1, Math.random()*2+1);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    for (let i = 0; i < 400; i++) {
      ctx.fillRect(Math.random()*w, Math.random()*h, Math.random()*3+1, Math.random()*3+1);
    }

    // Scratch hint text on mask
    ctx.fillStyle = 'rgba(80,90,100,0.55)';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🪙 RASCA AQUÍ 🪙', w/2, h/2);
    ctx.font = '13px Inter, sans-serif';
    ctx.fillStyle = 'rgba(80,90,100,0.4)';
    ctx.fillText('Descubre tus zonas', w/2, h/2 + 24);
  }

  _getScratchPercent() {
    const sCtx = this._scratchCtx;
    if (!sCtx) return 0;
    const cv = sCtx.canvas;
    const data = sCtx.getImageData(0, 0, cv.width, cv.height).data;
    let transparent = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 128) transparent++;
    }
    return transparent / (cv.width * cv.height);
  }

  _getBrushRadius() {
    const brushLevel = this.upgrades?.scratchBrush || 0;
    return 22 + brushLevel * 4;
  }

  _getScratchThreshold() {
    const thresholdLevel = this.upgrades?.scratchThreshold || 0;
    return 0.96 - thresholdLevel * 0.062;
  }

  _scratch(x, y) {
    const sCtx = this._scratchCtx;
    if (!sCtx) return;
    sCtx.globalCompositeOperation = 'destination-out';
    sCtx.beginPath();
    sCtx.arc(x, y, this._getBrushRadius(), 0, Math.PI * 2);
    sCtx.fill();

    if (Math.random() < 0.12) {
      const pct = this._getScratchPercent();
      this._progress = Math.min(1, pct);
      this.requestUpdate();
      if (pct >= this._getScratchThreshold() && !this._revealed) {
        this._triggerWin();
      }
    }
  }

  _triggerWin() {
    this._revealed = true;
    // Auto-erase remaining mask
    const sCtx = this._scratchCtx;
    if (sCtx) {
      sCtx.globalCompositeOperation = 'destination-out';
      sCtx.fillRect(0, 0, sCtx.canvas.width, sCtx.canvas.height);
    }
    this._progress = 1;
    this._phase = 'win';
    this.requestUpdate();

    // Dispatch win event after short delay, then fly out
    setTimeout(() => {
      this._emitBurst();
    }, 80);

    setTimeout(() => {
      this._flyOut();
    }, 1600);
  }

  _flyOut() {
    this._phase = 'fly-out';
    this.requestUpdate();
    setTimeout(() => {
      this._phase = 'hidden';
      this.requestUpdate();
      this.dispatchEvent(new CustomEvent('scratch-complete', {
        detail: { card: this.card },
        bubbles: true,
        composed: true
      }));
    }, 520);
  }

  _emitBurst() {
    const wrap = this.shadowRoot?.querySelector('.card-wrapper');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const colors = ['#FFD700','#FF6B6B','#4ECDC4','#45B7D1','#96CEB4','#FFEAA7','#DDA0DD','#98D8C8'];
    const burst = document.createElement('div');
    burst.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:3100;`;

    for (let i = 0; i < 40; i++) {
      const p = document.createElement('div');
      const angle = (i / 40) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 80 + Math.random() * 200;
      const bx = Math.cos(angle) * dist;
      const by = Math.sin(angle) * dist;
      const size = 6 + Math.random() * 12;
      const delay = Math.random() * 0.15;
      p.style.cssText = `
        position:absolute;
        left:${cx}px; top:${cy}px;
        width:${size}px; height:${size}px;
        border-radius:${Math.random()>0.5?'50%':'2px'};
        background:${colors[i % colors.length]};
        --bx:${bx}px; --by:${by}px;
        animation: burstFly 0.9s ease-out ${delay}s forwards;
      `;
      burst.appendChild(p);
    }

    // Inject the animation keyframe once
    if (!document.querySelector('#burst-style')) {
      const s = document.createElement('style');
      s.id = 'burst-style';
      s.textContent = `@keyframes burstFly{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--bx),var(--by)) scale(0);opacity:0}}`;
      document.head.appendChild(s);
    }

    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 1200);
  }

  // ---- Event Handlers ----
  _onMouseDown(e) {
    this._isScratching = true;
    this._scratchAt(e);
  }
  _onMouseMove(e) {
    if (!this._isScratching) return;
    this._scratchAt(e);
  }
  _onMouseUp() { this._isScratching = false; }

  _onTouchStart(e) {
    e.preventDefault();
    this._isScratching = true;
    this._scratchAt(e.touches[0]);
  }
  _onTouchMove(e) {
    e.preventDefault();
    if (!this._isScratching) return;
    this._scratchAt(e.touches[0]);
  }
  _onTouchEnd() { this._isScratching = false; }

  _scratchAt(e) {
    const cv = this.shadowRoot?.querySelector('#scratch-canvas');
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (cv.width / rect.width);
    const y = (e.clientY - rect.top)  * (cv.height / rect.height);
    this._scratch(x, y);
  }

  _getWrapStyle() {
    // Center of screen minus half card size
    const cw = 350, ch = 350 + 60; // card + hint + bar
    const cx = window.innerWidth / 2  - cw / 2;
    const cy = window.innerHeight / 2 - ch / 2;

    // Start from shop button (bottom-right area)
    let startX = '40vw', startY = '30vh';
    if (this._startRect) {
      startX = `${this._startRect.left - cx - cw/2}px`;
      startY = `${this._startRect.top  - cy - ch/2}px`;
    }
    // End to hand area (bottom-center)
    const endX = `${window.innerWidth / 2 - cx - cw / 2}px`;
    const endY = `${window.innerHeight - cy - ch}px`;

    return `left:${cx}px; top:${cy}px; --start-x:${startX}; --start-y:${startY}; --end-x:${endX}; --end-y:${endY};`;
  }

  render() {
    if (this._phase === 'hidden') return html``;

    const isWin = this._phase === 'win' || this._phase === 'fly-out';
    const tier = this.card?.tier || 'common';

    return html`
      <div class="backdrop ${this._phase !== 'hidden' ? 'active' : ''}"></div>

      <div
        class="card-wrapper ${this._phase}"
        style="${this._getWrapStyle()}"
      >
        <div class="hint-text">
          ${isWin ? '🎉 ¡Carta Desbloqueada!' : '← Rasca para revelar →'}
        </div>

        <div class="scratch-canvas-wrap"
          @mousedown=${this._onMouseDown}
          @mousemove=${this._onMouseMove}
          @mouseup=${this._onMouseUp}
          @touchstart=${this._onTouchStart}
          @touchmove=${this._onTouchMove}
          @touchend=${this._onTouchEnd}
        >
          <canvas id="city-canvas"></canvas>
          <canvas id="scratch-canvas"></canvas>
          <span class="tier-badge tier-${tier}">${tier}</span>
          ${isWin ? html`<div class="win-text">¡GANASTE!</div>` : ''}
        </div>

        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${Math.round(this._progress*100)}%"></div>
        </div>
      </div>
    `;
  }
}

customElements.define('scratch-card-overlay', ScratchCardOverlay);
