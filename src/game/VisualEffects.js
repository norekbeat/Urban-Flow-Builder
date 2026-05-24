export class VisualEffects {
  constructor() {
    this.floatingTexts = [];
    this.screenShake = { x: 0, y: 0, intensity: 0, duration: 0, elapsed: 0 };
    this.flashEffects = [];
    this.ripples = [];
    this.cellGlows = new Map();
    this.particleBursts = [];

    this.colors = {
      money: '#4ADE80',
      moneyNegative: '#EF4444',
      income: '#22C55E',
      expense: '#DC2626',
      population: '#60A5FA',
      happiness: '#FBBF24',
      commerce: '#A78BFA',
      industry: '#F97316',
      disaster: '#991B1B',
      celebration: '#FFD700',
      epic: '#8B5CF6',
      legendary: '#F59E0B',
      rare: '#3B82F6',
      common: '#9CA3AF',
      park: '#22C55E',
      residential: '#60A5FA',
      empty: '#6B7280',
      upgrade: '#06B6D4',
      milestone: '#EC4899',
      corruption: '#7C3AED',
      decay: '#92400E',
      tax: '#14B8A6',
      bonus: '#10B981'
    };

    this.shakeProfiles = {
      light: { intensity: 3, duration: 150 },
      medium: { intensity: 6, duration: 250 },
      heavy: { intensity: 12, duration: 400 },
      disaster: { intensity: 20, duration: 600 },
      catastrophic: { intensity: 35, duration: 900 },
      prestige: { intensity: 8, duration: 500 }
    };
  }

  screenShake(profileOrIntensity, duration) {
    if (typeof profileOrIntensity === 'string') {
      const profile = this.shakeProfiles[profileOrIntensity];
      if (profile) {
        this.screenShake.intensity = profile.intensity;
        this.screenShake.duration = profile.duration;
      }
    } else {
      this.screenShake.intensity = profileOrIntensity;
      this.screenShake.duration = duration;
    }
    this.screenShake.elapsed = 0;
  }

  showFloatingText(screenX, screenY, text, color, type = 'default') {
    const fallbackX = window.innerWidth / 2;
    const fallbackY = window.innerHeight / 2;
    const x = (screenX !== undefined && screenX !== null && !isNaN(screenX)) ? screenX : fallbackX;
    const y = (screenY !== undefined && screenY !== null && !isNaN(screenY)) ? screenY : fallbackY;

    const normalizedColor = this.colors[color] || color || this.colors.money;

    const baseFontSize = type === 'large' ? 28 : type === 'small' ? 14 : 20;
    const verticalOffset = type === 'income' ? -30 : type === 'expense' ? 10 : 0;

    this.floatingTexts.push({
      x: x,
      y: y + verticalOffset,
      text: String(text),
      color: normalizedColor,
      type,
      fontSize: baseFontSize,
      alpha: 1,
      life: 0,
      maxLife: type === 'permanent' ? 300 : 90,
      velocityY: type === 'income' ? -1.2 : type === 'expense' ? 0.8 : -1.0,
      velocityX: (Math.random() - 0.5) * 0.5,
      scale: 1,
      scalePhase: 0,
      glow: type === 'legendary' || type === 'epic' || type === 'celebration',
      glowIntensity: type === 'legendary' ? 15 : type === 'epic' ? 10 : type === 'celebration' ? 12 : 5,
      shadowColor: normalizedColor
    });
  }

  screenFlash(color, intensity = 0.4, duration = 300) {
    const normalizedColor = this.colors[color] || color || '#FFFFFF';

    this.flashEffects.push({
      color: normalizedColor,
      intensity: Math.min(1, intensity),
      duration,
      elapsed: 0,
      alpha: 0,
      fadeIn: 50,
      hold: duration - 100,
      fadeOut: 50
    });
  }

  ripple(screenX, screenY, color = 'default', options = {}) {
    const fallbackX = window.innerWidth / 2;
    const fallbackY = window.innerHeight / 2;
    const x = (screenX !== undefined && screenX !== null && !isNaN(screenX)) ? screenX : fallbackX;
    const y = (screenY !== undefined && screenY !== null && !isNaN(screenY)) ? screenY : fallbackY;

    const normalizedColor = this.colors[color] || color || this.colors.money;

    this.ripples.push({
      x: x,
      y: y,
      color: normalizedColor,
      radius: 0,
      maxRadius: options.maxRadius || 80,
      lineWidth: options.lineWidth || 3,
      alpha: 1,
      life: 0,
      maxLife: options.maxLife || 600,
      speed: options.speed || 150,
      rings: options.rings || 1,
      currentRing: 0,
      ringDelay: options.ringDelay || 150,
      ringTimer: 0
    });
  }

  cellGlow(gridX, gridY, color, duration = 1000) {
    const fallbackX = window.innerWidth / 2;
    const fallbackY = window.innerHeight / 2;
    const x = (gridX !== undefined && gridX !== null && !isNaN(gridX)) ? gridX : fallbackX;
    const y = (gridY !== undefined && gridY !== null && !isNaN(gridY)) ? gridY : fallbackY;

    const key = `${x},${y}`;

    const existing = this.cellGlows.get(key);
    if (existing) {
      existing.life = 0;
      existing.maxLife = duration;
      existing.color = this.colors[color] || color || this.colors.money;
    } else {
      this.cellGlows.set(key, {
        gridX: x,
        gridY: y,
        color: this.colors[color] || color || this.colors.money,
        alpha: 0.8,
        life: 0,
        maxLife: duration,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.008 + Math.random() * 0.004,
        radius: 0,
        maxRadius: 40
      });
    }
  }

  particleBurst(x, y, count = 20, color = 'celebration', options = {}) {
    const fallbackX = window.innerWidth / 2;
    const fallbackY = window.innerHeight / 2;
    const px = (x !== undefined && x !== null && !isNaN(x)) ? x : fallbackX;
    const py = (y !== undefined && y !== null && !isNaN(y)) ? y : fallbackY;

    const normalizedColor = this.colors[color] || color || this.colors.celebration;

    const burst = {
      x: px,
      y: py,
      color: normalizedColor,
      particles: [],
      alpha: 1,
      life: 0,
      maxLife: options.maxLife || 800,
      gravity: options.gravity !== undefined ? options.gravity : 0.08,
      friction: options.friction !== undefined ? options.friction : 0.98,
      spread: options.spread || 6,
      minSpeed: options.minSpeed || 2,
      maxSpeed: options.maxSpeed || 8,
      minSize: options.minSize || 2,
      maxSize: options.maxSize || 6,
      count: Math.min(count, 50),
      shape: options.shape || 'circle',
      rotation: 0,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      glow: options.glow !== undefined ? options.glow : true,
      trail: options.trail !== undefined ? options.trail : true,
      colors: options.colors ? options.colors.map(c => this.colors[c] || c) : [normalizedColor]
    };

    for (let i = 0; i < burst.count; i++) {
      const angle = (Math.PI * 2 * i) / burst.count + (Math.random() - 0.5) * 0.5;
      const speed = burst.minSpeed + Math.random() * (burst.maxSpeed - burst.minSpeed);
      const size = burst.minSize + Math.random() * (burst.maxSize - burst.minSize);

      burst.particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed * burst.spread,
        vy: Math.sin(angle) * speed * burst.spread,
        size,
        alpha: 1,
        life: 0,
        maxLife: 40 + Math.random() * 40,
        color: burst.colors[Math.floor(Math.random() * burst.colors.length)],
        trail: burst.trail ? [] : null,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3
      });
    }

    this.particleBursts.push(burst);
  }

  triggerDisasterEffect() {
    this.screenShake('disaster');
    this.screenFlash(this.colors.disaster, 0.5, 400);
    this.ripple(window.innerWidth / 2, window.innerHeight / 2, 'disaster', {
      maxRadius: Math.max(window.innerWidth, window.innerHeight),
      speed: 800,
      rings: 3,
      ringDelay: 100
    });
  }

  triggerIncomeEffect(amount, screenX, screenY) {
    const isPositive = amount >= 0;
    const color = isPositive ? 'income' : 'expense';
    const prefix = isPositive ? '+' : '';

    this.showFloatingText(screenX, screenY - 20, `${prefix}$${Math.abs(amount).toLocaleString()}`, color, 'income');

    if (Math.abs(amount) > 100) {
      this.particleBurst(screenX, screenY, Math.min(Math.abs(amount) / 10, 15), isPositive ? 'celebration' : 'decay', {
        minSpeed: 1,
        maxSpeed: 3,
        gravity: 0.05
      });
    }
  }

  triggerPurchaseEffect(screenX, screenY) {
    this.ripple(screenX, screenY, 'upgrade', {
      maxRadius: 60,
      speed: 100,
      rings: 2,
      ringDelay: 80
    });
    this.particleBurst(screenX, screenY, 12, 'upgrade', {
      minSpeed: 1,
      maxSpeed: 4,
      gravity: 0.1,
      colors: ['upgrade', 'celebration']
    });
  }

  triggerCardPlaceEffect(screenX, screenY) {
    this.screenShake('light');
    this.ripple(screenX, screenY, 'park', {
      maxRadius: 80,
      speed: 120,
      rings: 2,
      ringDelay: 60
    });
    this.particleBurst(screenX, screenY, 15, 'celebration', {
      minSpeed: 2,
      maxSpeed: 5,
      gravity: 0.06,
      colors: ['celebration', 'income', 'park']
    });
  }

  triggerPrestigeEffect() {
    this.screenShake('prestige');
    this.screenFlash(this.colors.legendary, 0.6, 800);

    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight;
        this.particleBurst(x, y, 30, 'legendary', {
          minSpeed: 3,
          maxSpeed: 10,
          gravity: 0.02,
          colors: ['legendary', 'epic', 'celebration', 'income']
        });
      }, i * 150);
    }
  }

  triggerMilestoneEffect() {
    this.screenFlash(this.colors.milestone, 0.4, 500);
    this.screenShake('medium');

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const x = centerX + Math.cos(angle) * 200;
      const y = centerY + Math.sin(angle) * 200;
      this.particleBurst(x, y, 20, 'milestone', {
        minSpeed: 2,
        maxSpeed: 6,
        gravity: 0.03,
        colors: ['milestone', 'legendary', 'epic']
      });
    }
  }

  triggerUpgradeEffect(screenX, screenY) {
    this.screenShake('light');
    this.ripple(screenX, screenY, 'upgrade', {
      maxRadius: 100,
      speed: 150,
      rings: 3,
      ringDelay: 100
    });
    this.particleBurst(screenX, screenY, 25, 'upgrade', {
      minSpeed: 2,
      maxSpeed: 7,
      gravity: 0.04,
      colors: ['upgrade', 'celebration', 'legendary']
    });
  }

  triggerCollectionCompleteEffect() {
    this.screenFlash(this.colors.epic, 0.5, 600);
    this.screenShake('heavy');

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const distance = 150 + Math.random() * 100;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      this.particleBurst(x, y, 15, 'epic', {
        minSpeed: 3,
        maxSpeed: 8,
        gravity: 0.02,
        colors: ['epic', 'legendary', 'celebration']
      });
    }
  }

  update(deltaTime) {
    this.updateScreenShake(deltaTime);
    this.updateFloatingTexts(deltaTime);
    this.updateFlashEffects(deltaTime);
    this.updateRipples(deltaTime);
    this.updateCellGlows(deltaTime);
    this.updateParticleBursts(deltaTime);
  }

  updateScreenShake(deltaTime) {
    if (this.screenShake.duration > 0) {
      this.screenShake.elapsed += deltaTime;

      if (this.screenShake.elapsed >= this.screenShake.duration) {
        this.screenShake.intensity = 0;
        this.screenShake.x = 0;
        this.screenShake.y = 0;
        this.screenShake.duration = 0;
        this.screenShake.elapsed = 0;
      } else {
        const progress = this.screenShake.elapsed / this.screenShake.duration;
        const decay = 1 - this.easeOutQuad(progress);
        const intensity = this.screenShake.intensity * decay;

        const frequency = 30 + progress * 20;
        const time = this.screenShake.elapsed * 0.001;

        this.screenShake.x = Math.sin(time * frequency) * intensity;
        this.screenShake.y = Math.cos(time * frequency * 1.3) * intensity;
      }
    }
  }

  updateFloatingTexts(deltaTime) {
    this.floatingTexts = this.floatingTexts.filter(ft => {
      ft.life += deltaTime;
      ft.y += ft.velocityY;
      ft.x += ft.velocityX;

      const progress = ft.life / ft.maxLife;

      if (progress < 0.1) {
        ft.scale = 0.5 + (progress / 0.1) * 0.5;
        ft.alpha = progress / 0.1;
      } else if (progress > 0.7) {
        ft.scale = 1 + ((progress - 0.7) / 0.3) * 0.3;
        ft.alpha = 1 - ((progress - 0.7) / 0.3);
      } else {
        ft.scale = 1 + Math.sin(ft.life * 0.01) * 0.05;
      }

      if (ft.glow) {
        ft.glowIntensity *= 0.995;
      }

      return ft.life < ft.maxLife;
    });
  }

  updateFlashEffects(deltaTime) {
    this.flashEffects = this.flashEffects.filter(flash => {
      flash.elapsed += deltaTime;

      if (flash.elapsed < flash.fadeIn) {
        flash.alpha = (flash.elapsed / flash.fadeIn) * flash.intensity;
      } else if (flash.elapsed < flash.fadeIn + flash.hold) {
        flash.alpha = flash.intensity;
      } else if (flash.elapsed < flash.duration) {
        const fadeProgress = (flash.elapsed - flash.fadeIn - flash.hold) / flash.fadeOut;
        flash.alpha = flash.intensity * (1 - fadeProgress);
      } else {
        return false;
      }

      return true;
    });
  }

  updateRipples(deltaTime) {
    this.ripples = this.ripples.filter(ripple => {
      ripple.life += deltaTime;

      ripple.ringTimer += deltaTime;
      if (ripple.currentRing < ripple.rings - 1 && ripple.ringTimer >= ripple.ringDelay) {
        ripple.currentRing++;
        ripple.ringTimer = 0;
      }

      const progress = ripple.life / ripple.maxLife;
      ripple.radius = progress * ripple.maxRadius;
      ripple.alpha = (1 - this.easeOutQuad(progress)) * 0.8;

      return ripple.life < ripple.maxLife;
    });
  }

  updateCellGlows(deltaTime) {
    const toRemove = [];

    this.cellGlows.forEach((glow, key) => {
      glow.life += deltaTime;
      glow.pulsePhase += glow.pulseSpeed * deltaTime;

      const progress = glow.life / glow.maxLife;
      const pulseFactor = 0.7 + Math.sin(glow.pulsePhase) * 0.3;
      glow.alpha = (1 - this.easeOutQuad(progress)) * 0.8 * pulseFactor;
      glow.radius = progress * glow.maxRadius;

      if (glow.life >= glow.maxLife) {
        toRemove.push(key);
      }
    });

    toRemove.forEach(key => this.cellGlows.delete(key));
  }

  updateParticleBursts(deltaTime) {
    this.particleBursts = this.particleBursts.filter(burst => {
      burst.life += deltaTime;
      burst.rotation += burst.rotationSpeed;

      const progress = burst.life / burst.maxLife;
      burst.alpha = 1 - this.easeOutQuad(progress);

      let activeParticles = 0;

      burst.particles.forEach(p => {
        if (p.life < p.maxLife) {
          p.life += deltaTime;

          p.vy += burst.gravity;
          p.vx *= burst.friction;
          p.vy *= burst.friction;

          p.x += p.vx;
          p.y += p.vy;

          if (p.trail) {
            p.trail.push({ x: p.x, y: p.y, alpha: 1 });
            if (p.trail.length > 8) {
              p.trail.shift();
            }
            p.trail.forEach(t => t.alpha *= 0.85);
          }

          const particleProgress = p.life / p.maxLife;
          p.alpha = (1 - this.easeOutQuad(particleProgress));
          p.rotation += p.rotationSpeed;

          activeParticles++;
        }
      });

      return burst.life < burst.maxLife || activeParticles > 0;
    });
  }

  render(ctx, width, height) {
    ctx.save();

    this.renderCellGlows(ctx);
    this.renderRipples(ctx);
    this.renderParticleBursts(ctx);
    this.renderFloatingTexts(ctx);
    this.renderFlashEffects(ctx, width, height);

    ctx.restore();
  }

  renderCellGlows(ctx) {
    this.cellGlows.forEach(glow => {
      ctx.save();

      const gradient = ctx.createRadialGradient(
        glow.gridX, glow.gridY, 0,
        glow.gridX, glow.gridY, glow.radius + 20
      );

      gradient.addColorStop(0, this.hexToRgba(glow.color, glow.alpha * 0.6));
      gradient.addColorStop(0.5, this.hexToRgba(glow.color, glow.alpha * 0.3));
      gradient.addColorStop(1, this.hexToRgba(glow.color, 0));

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(glow.gridX, glow.gridY, glow.radius + 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  renderRipples(ctx) {
    this.ripples.forEach(ripple => {
      ctx.save();

      for (let i = 0; i <= ripple.currentRing; i++) {
        const ringProgress = Math.max(0, (ripple.life - i * ripple.ringDelay) / ripple.maxLife);
        const ringRadius = ringProgress * ripple.maxRadius;
        const ringAlpha = (1 - this.easeOutQuad(ringProgress)) * 0.8 * (1 - i * 0.2);

        ctx.strokeStyle = this.hexToRgba(ripple.color, ringAlpha);
        ctx.lineWidth = Math.max(1, ripple.lineWidth * (1 - ringProgress * 0.5));
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  renderParticleBursts(ctx) {
    this.particleBursts.forEach(burst => {
      ctx.save();
      ctx.translate(burst.x, burst.y);
      ctx.rotate(burst.rotation);
      ctx.translate(-burst.x, -burst.y);
      ctx.globalAlpha = burst.alpha;

      burst.particles.forEach(p => {
        if (p.life >= p.maxLife) return;

        if (p.trail && p.trail.length > 0) {
          p.trail.forEach((t, ti) => {
            ctx.fillStyle = this.hexToRgba(p.color, t.alpha * p.alpha * 0.5);
            ctx.beginPath();
            ctx.arc(t.x, t.y, p.size * 0.5 * (ti / p.trail.length), 0, Math.PI * 2);
            ctx.fill();
          });
        }

        ctx.save();

        if (burst.glow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }

        ctx.fillStyle = this.hexToRgba(p.color, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (burst.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (burst.shape === 'star') {
          this.drawStar(ctx, 0, 0, 5, p.size, p.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      ctx.restore();
    });
  }

  renderFloatingTexts(ctx) {
    this.floatingTexts.forEach(ft => {
      ctx.save();
      ctx.globalAlpha = ft.alpha;

      if (ft.glow) {
        ctx.shadowColor = ft.shadowColor;
        ctx.shadowBlur = ft.glowIntensity;
      }

      const fontSize = Math.floor(ft.fontSize * ft.scale);
      ctx.font = `bold ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = ft.color;

      const textY = ft.y - fontSize * 0.3;
      ctx.fillText(ft.text, ft.x, textY);

      if (ft.type === 'legendary' || ft.type === 'epic') {
        ctx.shadowBlur = 0;
        ctx.globalAlpha = ft.alpha * 0.5;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(ft.text, ft.x, textY);
      }

      ctx.restore();
    });
  }

  renderFlashEffects(ctx, width, height) {
    this.flashEffects.forEach(flash => {
      ctx.save();
      ctx.globalAlpha = flash.alpha;
      ctx.fillStyle = flash.color;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    });
  }

  hexToRgba(hex, alpha) {
    if (hex.startsWith('rgba') || hex.startsWith('rgb')) {
      const match = hex.match(/[\d.]+/g);
      if (match) {
        return `rgba(${match.slice(0, 3).join(',')},${alpha})`;
      }
      return hex;
    }

    let r, g, b;

    if (hex.startsWith('#')) {
      hex = hex.slice(1);
    }

    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      return hex;
    }

    return `rgba(${r},${g},${b},${alpha})`;
  }

  easeOutQuad(t) {
    return t * (2 - t);
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }

    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  clear() {
    this.floatingTexts = [];
    this.screenShake = { x: 0, y: 0, intensity: 0, duration: 0, elapsed: 0 };
    this.flashEffects = [];
    this.ripples = [];
    this.cellGlows.clear();
    this.particleBursts = [];
  }
}

export const visualEffects = new VisualEffects();
