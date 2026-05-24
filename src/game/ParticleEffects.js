export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.maxParticles = 200;
  }

  emit(x, y, type, count = 5) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }

      const particle = this._createParticle(x, y, type);
      this.particles.push(particle);
    }
  }

  _createParticle(x, y, type) {
    const configs = {
      smoke: { vx: 0, vy: -0.5, size: 3, life: 60, color: 'rgba(100,100,100,0.3)' },
      birds: { vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, size: 2, life: 120, color: '#333' },
      fireflies: { vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, size: 2, life: 90, color: '#FFFF66' },
      sparks: { vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, size: 1.5, life: 30, color: '#FFA500' },
      neon_flicker: { vx: 0, vy: 0, size: 4, life: 10, color: '#FF00FF', flicker: true },
      chimney_smoke: { vx: (Math.random() - 0.5) * 0.3, vy: -0.8, size: 4, life: 50, color: 'rgba(80,80,80,0.4)' },
      tent_pulse: { vx: 0, vy: 0, size: 2, life: 30, color: 'rgba(255,200,100,0.5)', pulse: true },
      lights: { vx: 0, vy: 0, size: 2, life: 60, color: '#FFDD44', twinkle: true },
      windows_lit: { vx: 0, vy: 0, size: 2, life: 90, color: '#FFFFAA', twinkle: true },
      antenna_glow: { vx: 0, vy: 0, size: 3, life: 40, color: '#FF4444', pulse: true },
      sway: { vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, size: 2, life: 80, color: '#90EE90' },
      butterflies: { vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5, size: 2, life: 100, color: '#FF69B4' },
      fountain: { vx: (Math.random() - 0.5) * 1, vy: -Math.random() * 1.5, size: 2, life: 40, color: '#87CEEB' },
      deer: { vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, size: 2, life: 150, color: '#8B4513' },
      sign_bob: { vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, size: 2, life: 50, color: '#FFD700' },
      awning_flutter: { vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.2, size: 2, life: 40, color: '#FF6B6B' },
      parking_lights: { vx: 0, vy: 0, size: 3, life: 30, color: '#FFFF00', flicker: true },
      spa_light: { vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, size: 2, life: 60, color: '#E0E0FF' },
      led_board: { vx: 0, vy: 0, size: 2, life: 20, color: '#00FF00', flicker: true },
      smoke_stack: { vx: (Math.random() - 0.5) * 0.4, vy: -1.0, size: 5, life: 60, color: 'rgba(60,60,60,0.5)' },
      gear_turn: { vx: 0, vy: 0, size: 3, life: 30, color: '#A0A0A0', rotate: true },
      crane_move: { vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.3, size: 3, life: 60, color: '#FFA500' },
      conveyor: { vx: 0.5, vy: 0, size: 2, life: 40, color: '#808080' },
      high_voltage: { vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, size: 1, life: 15, color: '#FFFF00', flicker: true },
      gold_sparkle: { vx: (Math.random() - 0.5) * 1, vy: (Math.random() - 0.5) * 1, size: 2, life: 30, color: '#FFD700', sparkle: true },
      silver_shimmer: { vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, size: 1.5, life: 40, color: '#C0C0C0', shimmer: true }
    };

    return { x, y, ...configs[type], frame: 0 };
  }

  update() {
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.frame++;
      return p.frame < p.life;
    });
  }

  render(ctx) {
    for (const p of this.particles) {
      let alpha = 1 - (p.frame / p.life);

      if (p.flicker) {
        alpha *= Math.random() > 0.5 ? 1 : 0.3;
      }

      if (p.pulse) {
        const pulsePhase = Math.sin(p.frame * 0.3) * 0.5 + 0.5;
        alpha *= pulsePhase;
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  renderOnCell(ctx, cellX, cellY, cellSize, type, animationFrame) {
    const configs = {
      tent_pulse: { count: 1, offsetY: -cellSize * 0.3, size: cellSize * 0.15 },
      smoke: { count: 2, offsetY: -cellSize * 0.4, spread: cellSize * 0.2 },
      chimney_smoke: { count: 3, offsetY: -cellSize * 0.5, spread: cellSize * 0.15 },
      lights: { count: 4, pattern: 'corners', size: cellSize * 0.08 },
      windows_lit: { count: 6, pattern: 'grid', size: cellSize * 0.06 },
      antenna_glow: { count: 1, offsetY: -cellSize * 0.45, size: cellSize * 0.1 },
      sway: { count: 3, offsetY: -cellSize * 0.2, spread: cellSize * 0.3 },
      birds: { count: 2, offsetY: -cellSize * 0.5, spread: cellSize * 0.4 },
      butterflies: { count: 3, offsetY: -cellSize * 0.3, spread: cellSize * 0.3 },
      fountain: { count: 5, offsetY: -cellSize * 0.1, spread: cellSize * 0.2 },
      deer: { count: 1, offsetY: -cellSize * 0.1, size: cellSize * 0.15 },
      fireflies: { count: 4, spread: cellSize * 0.5, size: cellSize * 0.05 },
      sign_bob: { count: 1, offsetY: -cellSize * 0.4, size: cellSize * 0.1 },
      awning_flutter: { count: 2, offsetY: -cellSize * 0.35, spread: cellSize * 0.2 },
      neon_flicker: { count: 2, offsetY: -cellSize * 0.3, size: cellSize * 0.08 },
      parking_lights: { count: 2, offsetY: cellSize * 0.3, size: cellSize * 0.06 },
      spa_light: { count: 3, spread: cellSize * 0.3, size: cellSize * 0.05 },
      led_board: { count: 4, offsetY: -cellSize * 0.4, size: cellSize * 0.04 },
      spark: { count: 3, offsetY: -cellSize * 0.3, spread: cellSize * 0.2 },
      smoke_stack: { count: 4, offsetY: -cellSize * 0.5, spread: cellSize * 0.1 },
      gear_turn: { count: 2, offsetY: -cellSize * 0.3, size: cellSize * 0.12 },
      crane_move: { count: 1, offsetY: -cellSize * 0.6, size: cellSize * 0.15 },
      conveyor: { count: 5, pattern: 'line', size: cellSize * 0.05 },
      high_voltage: { count: 3, offsetY: -cellSize * 0.4, spread: cellSize * 0.2 }
    };

    const config = configs[type];
    if (!config) return;

    const centerX = cellX + cellSize / 2;
    const centerY = cellY + cellSize / 2;

    for (let i = 0; i < config.count; i++) {
      let px, py, size = config.size || cellSize * 0.08;
      let alpha = 0.6;

      const phase = (animationFrame * 0.05 + i * 0.5) % 1;

      if (config.pattern === 'corners') {
        const corners = [
          { x: -0.3, y: -0.3 },
          { x: 0.3, y: -0.3 },
          { x: -0.3, y: 0.3 },
          { x: 0.3, y: 0.3 }
        ];
        const corner = corners[i % 4];
        px = centerX + corner.x * cellSize;
        py = centerY + corner.y * cellSize;
        alpha = Math.sin(phase * Math.PI) * 0.8;
      } else if (config.pattern === 'grid') {
        const cols = 3;
        const row = Math.floor(i / cols);
        const col = i % cols;
        px = centerX + (col - 1) * cellSize * 0.2;
        py = centerY + (row - 0.5) * cellSize * 0.25;
        alpha = Math.sin((phase + i * 0.2) * Math.PI) * 0.7;
      } else if (config.pattern === 'line') {
        px = centerX - cellSize * 0.3 + (phase + i / config.count) % 1 * cellSize * 0.6;
        py = centerY;
        alpha = 0.5;
      } else {
        const spread = config.spread || cellSize * 0.2;
        const offsetY = config.offsetY || 0;
        px = centerX + (Math.random() - 0.5) * spread;
        py = centerY + offsetY + (Math.random() - 0.5) * spread * 0.5;
      }

      const flickerAlpha = type.includes('flicker') || type.includes('neon') || type.includes('led')
        ? (Math.random() > 0.3 ? alpha : alpha * 0.3)
        : alpha;

      ctx.globalAlpha = flickerAlpha;
      ctx.fillStyle = type === 'fireflies' ? '#FFFF66' :
                       type === 'sparks' ? '#FFA500' :
                       type === 'high_voltage' ? '#FFFF00' :
                       type === 'neon_flicker' ? '#FF00FF' :
                       type === 'led_board' ? '#00FF00' :
                       '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles = [];
  }
}
