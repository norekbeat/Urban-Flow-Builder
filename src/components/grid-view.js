import { LitElement, html, css } from 'lit';
import { ZONE_TYPES, getZoneColor, getZoneEmoji, rotateQuadrants } from '../game/Terrain.js';
import { CELL_EVOLUTIONS } from '../game/VisualEvolution.js';
import { ParticleSystem } from '../game/ParticleEffects.js';
import { visualEffects } from '../game/VisualEffects.js';
import { getIcon, GAME_ICONS } from '../assets/GameIcons.js';
import { drawCell as drawCityCell } from '../game/CityRenderer.js';
import { SPECIAL_BUILDINGS, rotateMatrix } from '../game/SpecialBuildings.js';
import { renderSpecialBuilding, renderSpecialBuildingPreview } from '../game/SpecialBuildingsRenderer.js';
import { TrafficSimulation } from '../game/TrafficSimulation.js';

export class GridView extends LitElement {
  static properties = {
    grid: { type: Object, hasChanged: () => true },
    camera: { type: Object, hasChanged: () => true },
    gameState: { type: Object, hasChanged: () => true },
    visualEvolution: { type: Object, hasChanged: () => true },
    _draggingCard: { type: Object, state: true },
    _dragPosition: { type: Object, state: true },
    _previewCells: { type: Array, state: true },
    _isPanning: { type: Boolean, state: true },
    _panStart: { type: Object, state: true },
    _newCells: { type: Object, state: true },
    _incomeFlash: { type: Number, state: true },
    _targetCamera: { type: Object, state: true },
    _hoveredCell: { type: Object, state: true },
    _cellHighlights: { type: Object, state: true },
    _draggingSpecialBuilding: { type: Object, state: true },
    _specialBuildingRotation: { type: Number, state: true }
  };

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    .grid-container {
      width: 100%;
      height: 100%;
      position: relative;
      cursor: grab;
    }

    .grid-container.panning {
      cursor: grabbing;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .drag-preview {
      position: fixed;
      pointer-events: none;
      z-index: 1000;
      opacity: 0.9;
    }
  `;

  constructor() {
    super();
    this._cellSize = 64;
    this._draggingCard = null;
    this._dragPosition = null;
    this._previewCells = [];
    this._isPanning = false;
    this._panStart = { x: 0, y: 0 };
    this._cameraStart = { x: 0, y: 0 };
    this._lastWheelTime = 0;
    this._wheelRotationBuffer = 0;
    this._newCells = new Map();
    this._incomeFlash = 0;
    this._targetCamera = null;
    this._animationFrame = 0;
    this._particleSystem = new ParticleSystem();
    this._visualEvolution = null;
    this._hoveredCell = null;
    this._cellHighlights = new Map();
    this._draggingSpecialBuilding = null;
    this._specialBuildingRotation = 0;
    this.trafficSimulation = new TrafficSimulation();
  }

  firstUpdated() {
    this._canvas = this.shadowRoot.querySelector('canvas');
    this._ctx = this._canvas.getContext('2d');
    this._resizeObserver = new ResizeObserver(() => this._resizeCanvas());
    this._resizeObserver.observe(this);
    this._resizeCanvas();
    this._startRenderLoop();
  }

  _resizeCanvas() {
    const rect = this.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this._canvas.width = rect.width * dpr;
    this._canvas.height = rect.height * dpr;
    this._ctx.scale(dpr, dpr);
    this._canvas.style.width = rect.width + 'px';
    this._canvas.style.height = rect.height + 'px';
  }

  _startRenderLoop() {
    const render = () => {
      this._updateCamera();
      this._updateNewCells();
      this._animationFrame++;
      this._particleSystem.update();
      if (this.trafficSimulation) {
        this.trafficSimulation.update(this.gameState);
      }
      this._render();
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  _updateCamera() {
    if (!this._targetCamera) return;
    if (!this.camera) return;

    const lerp = 0.15;
    this.camera.x += (this._targetCamera.x - this.camera.x) * lerp;
    this.camera.y += (this._targetCamera.y - this.camera.y) * lerp;

    const zoomDiff = Math.abs(this._targetCamera.zoom - this.camera.zoom);
    if (zoomDiff > 0.001) {
      this.camera.zoom += (this._targetCamera.zoom - this.camera.zoom) * lerp;
    } else {
      this.camera.zoom = this._targetCamera.zoom;
    }
  }

  _updateNewCells() {
    const now = Date.now();
    for (const [key, timestamp] of this._newCells) {
      if (now - timestamp > 2000) {
        this._newCells.delete(key);
      }
    }
  }

  triggerIncomeFlash() {
    this._incomeFlash = 1;
  }

  markCellsAsNew(gridX, gridY, card) {
    const quadrants = rotateQuadrants(card.quadrants, card.rotation || 0);

    const positions = [
      { gridX: gridX, gridY: gridY },
      { gridX: gridX + 1, gridY: gridY },
      { gridX: gridX, gridY: gridY + 1 },
      { gridX: gridX + 1, gridY: gridY + 1 }
    ];

    const now = Date.now();
    for (let i = 0; i < quadrants.length; i++) {
      if (quadrants[i].type !== 'empty') {
        const key = `${positions[i].gridX},${positions[i].gridY}`;
        this._newCells.set(key, now);
      }
    }
  }

  _render() {
    if (!this._ctx || !this.camera) return;

    const ctx = this._ctx;
    const rect = this.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const zoom = this.camera.zoom || 1;
    const cellSize = this._cellSize * zoom;

    ctx.fillStyle = '#E9ECEF';
    ctx.fillRect(0, 0, width, height);

    if (this._incomeFlash > 0) {
      ctx.fillStyle = `rgba(255, 215, 0, ${this._incomeFlash * 0.15})`;
      ctx.fillRect(0, 0, width, height);
      this._incomeFlash = Math.max(0, this._incomeFlash - 0.05);
    }

    const shakeX = visualEffects.screenShake?.x || 0;
    const shakeY = visualEffects.screenShake?.y || 0;
    const offsetX = this.camera.x + shakeX;
    const offsetY = this.camera.y + shakeY;

    const startCol = Math.floor(-offsetX / cellSize) - 2;
    const startRow = Math.floor(-offsetY / cellSize) - 2;
    const endCol = startCol + Math.ceil(width / cellSize) + 4;
    const endRow = startRow + Math.ceil(height / cellSize) + 4;

    ctx.strokeStyle = '#CED4DA';
    ctx.lineWidth = 1;

    for (let col = startCol; col <= endCol; col++) {
      const x = col * cellSize + offsetX;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let row = startRow; row <= endRow; row++) {
      const y = row * cellSize + offsetY;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const cells = this.grid?.getAllCells() || [];
    const now = Date.now();

    for (const cell of cells) {
      const screenX = cell.gridX * cellSize + offsetX;
      const screenY = cell.gridY * cellSize + offsetY;

      if (screenX + cellSize < 0 || screenX > width || screenY + cellSize < 0 || screenY > height) {
        continue;
      }

      const zoneInfo = ZONE_TYPES[cell.type];
      if (!zoneInfo) continue;

      // Procedural city rendering (overwrite = last placed card wins, handled by grid data)
      drawCityCell(ctx, screenX, screenY, cell.type, cell.gridX, cell.gridY, cellSize);

      const cellKey = `${cell.gridX},${cell.gridY}`;
      const newCellTimestamp = this._newCells.get(cellKey);
      if (newCellTimestamp) {
        const age = now - newCellTimestamp;
        const progress = age / 2000;
        const pulse = Math.sin(progress * Math.PI * 4) * (1 - progress);
        const glowSize = 4 + pulse * 8;
        const alpha = 0.3 + pulse * 0.4;

        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = glowSize;
        ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);
        ctx.shadowBlur = 0;
      }

      if (cell.isBonus) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);
      }

      if (cell.isCorrupted) {
        ctx.fillStyle = 'rgba(230, 57, 70, 0.4)';
        ctx.fillRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);
        ctx.save();
        ctx.fillStyle = '#E63946';
        ctx.beginPath();
        const cx = screenX + cellSize / 2;
        const cy = screenY + cellSize / 2;
        const size = cellSize * 0.4;
        ctx.moveTo(cx, cy - size);
        ctx.lineTo(cx - size, cy + size * 0.6);
        ctx.lineTo(cx + size, cy + size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${size}px Inter`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', cx, cy + size * 0.1);
        ctx.restore();
      }

      if (cell.localPollution > 0 && cell.type !== 'empty') {
        const pollutionAlpha = Math.min(0.6, cell.localPollution * 0.05);
        ctx.fillStyle = `rgba(105, 105, 105, ${pollutionAlpha})`;
        ctx.fillRect(screenX, screenY, cellSize, cellSize);
      }

      if (this.visualEvolution && cell.type !== 'empty') {
        const evolution = this.visualEvolution.getCellVisual(cell.gridX, cell.gridY, cell.type);
        if (evolution && evolution.level > 0) {
          this._drawEvolvedCell(ctx, cell, screenX, screenY, cellSize, evolution, zoom);
        }
      }

      if (cell.variant === 'silver') {
        ctx.strokeStyle = 'rgba(192, 192, 192, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX + 3, screenY + 3, cellSize - 6, cellSize - 6);
      } else if (cell.variant === 'gold') {
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX + 3, screenY + 3, cellSize - 6, cellSize - 6);

        if (this._animationFrame % 30 === 0) {
          this._particleSystem.emit(
            screenX + Math.random() * cellSize,
            screenY + Math.random() * cellSize,
            'gold_sparkle',
            1
          );
        }
      }
    }

    if (this._previewCells.length > 0) {
      ctx.globalAlpha = 0.65;
      for (const cell of this._previewCells) {
        const zoneInfo = ZONE_TYPES[cell.type];
        if (!zoneInfo) continue;

        const screenX = cell.gridX * cellSize + offsetX;
        const screenY = cell.gridY * cellSize + offsetY;

        // Preview uses a temporary seed based on drag position
        drawCityCell(ctx, screenX, screenY, cell.type, cell.gridX, cell.gridY, cellSize);

        ctx.strokeStyle = '#4361EE';
        ctx.lineWidth = 3;
        ctx.strokeRect(screenX + 1, screenY + 1, cellSize - 2, cellSize - 2);
      }
      ctx.globalAlpha = 1;
    }

    if (this._dragPosition && this._draggingCard) {
      ctx.globalAlpha = 0.55;
      for (const cell of this._previewCells) {
        const zoneInfo = ZONE_TYPES[cell.type];
        if (!zoneInfo) continue;

        const screenX = cell.gridX * cellSize + offsetX;
        const screenY = cell.gridY * cellSize + offsetY;

        drawCityCell(ctx, screenX, screenY, cell.type, cell.gridX, cell.gridY, cellSize);

        ctx.strokeStyle = '#4361EE';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(screenX + 1, screenY + 1, cellSize - 2, cellSize - 2);
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }

    this._particleSystem.render(ctx);

    // Render placed special buildings
    const placedBuildings = this.gameState?.getSpecialBuildingsPlaced?.() || [];
    for (const placed of placedBuildings) {
      const buildingDef = { ...SPECIAL_BUILDINGS[placed.id], ...placed };
      const screenX = placed.gridX * cellSize + offsetX;
      const screenY = placed.gridY * cellSize + offsetY;
      renderSpecialBuilding(ctx, buildingDef, screenX, screenY, cellSize);
    }

    // Draw special building drag preview
    if (this._draggingSpecialBuilding && this._previewCells.length > 0) {
      const buildingDef = { ...this._draggingSpecialBuilding };
      const minX = Math.min(...this._previewCells.map(c => c.gridX));
      const minY = Math.min(...this._previewCells.map(c => c.gridY));
      const screenX = minX * cellSize + offsetX;
      const screenY = minY * cellSize + offsetY;

      ctx.globalAlpha = 0.6;
      renderSpecialBuildingPreview(ctx, buildingDef, screenX, screenY, cellSize);
      ctx.globalAlpha = 1;
    }

    // Draw hover effect
    if (this._hoveredCell && !this._draggingCard) {
      this._drawCellHover(ctx, this._hoveredCell.x, this._hoveredCell.y);
    }

    if (this.trafficSimulation) {
      this.trafficSimulation.render(ctx, cellSize, offsetX, offsetY, this._animationFrame);
    }

    // Update and render visual effects (floating text, confeti, prestige firework bursts, weather)
    visualEffects.update(16); // ~60fps delta
    visualEffects.render(ctx, width, height);
  }

  _drawEvolvedCell(ctx, cell, screenX, screenY, cellSize, evolution, zoom) {
    const baseColor = ZONE_TYPES[cell.type].color;
    const evolvedColor = evolution.color;

    const r1 = parseInt(baseColor.slice(1, 3), 16);
    const g1 = parseInt(baseColor.slice(3, 5), 16);
    const b1 = parseInt(baseColor.slice(5, 7), 16);
    const r2 = parseInt(evolvedColor.slice(1, 3), 16);
    const g2 = parseInt(evolvedColor.slice(3, 5), 16);
    const b2 = parseInt(evolvedColor.slice(5, 7), 16);

    const blendFactor = Math.min(1, evolution.progressToNext * 0.5 + 0.2);
    const r = Math.round(r1 + (r2 - r1) * blendFactor);
    const g = Math.round(g1 + (g2 - g1) * blendFactor);
    const b = Math.round(b1 + (b2 - b1) * blendFactor);
    const blendedColor = `rgb(${r}, ${g}, ${b})`;

    // Draw city base then apply evolved color tint on top
    drawCityCell(ctx, screenX, screenY, cell.type, cell.gridX, cell.gridY, cellSize);
    ctx.fillStyle = blendedColor.replace('rgb(', 'rgba(').replace(')', ',0.25)');
    ctx.fillRect(screenX, screenY, cellSize, cellSize);

    const sizeRatio = evolution.size || 1;
    const iconSize = cellSize * sizeRatio * 0.5;
    const iconX = screenX + cellSize / 2;
    const iconY = screenY + cellSize / 2;

    this._drawSimpleIcon(ctx, evolution.icon, iconX, iconY, iconSize);

    if (evolution.animation && evolution.level > 0) {
      this._particleSystem.renderOnCell(
        ctx, screenX, screenY, cellSize,
        evolution.animation, this._animationFrame
      );
    }

    if (evolution.level < evolution.maxLevel && zoom > 0.6) {
      this._drawProgressRing(ctx, screenX, screenY, cellSize, evolution.progressToNext);
    }
  }

  _drawProgressRing(ctx, screenX, screenY, cellSize, progress) {
    const centerX = screenX + cellSize / 2;
    const centerY = screenY + cellSize / 2;
    const radius = cellSize / 2 - 4;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.stroke();
  }

  _drawSimpleIcon(ctx, iconName, x, y, size) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;

    switch (iconName) {
      case 'tent':
        ctx.beginPath();
        ctx.moveTo(x, y - size / 2);
        ctx.lineTo(x - size / 2, y + size / 2);
        ctx.lineTo(x + size / 2, y + size / 2);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'hut':
      case 'house':
        ctx.beginPath();
        ctx.moveTo(x, y - size / 2);
        ctx.lineTo(x + size / 2, y);
        ctx.lineTo(x + size / 2, y + size / 2);
        ctx.lineTo(x - size / 2, y + size / 2);
        ctx.lineTo(x - size / 2, y);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'skyscraper':
        ctx.strokeRect(x - size / 4, y - size / 2, size / 2, size);
        break;
      default:
        ctx.beginPath();
        ctx.arc(x, y, size / 3, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
  }

  _drawCellHover(ctx, gridX, gridY) {
    const zoom = this.camera?.zoom || 1;
    const cellSize = this._cellSize * zoom;
    const offsetX = this.camera?.x || 0;
    const offsetY = this.camera?.y || 0;

    const screenX = gridX * cellSize + offsetX;
    const screenY = gridY * cellSize + offsetY;

    ctx.fillStyle = 'rgba(67, 97, 238, 0.15)';
    ctx.fillRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);

    ctx.strokeStyle = 'rgba(67, 97, 238, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);
  }

  _screenToGrid(screenX, screenY) {
    const rect = this.getBoundingClientRect();
    const zoom = this.camera.zoom || 1;
    const cellSize = this._cellSize * zoom;

    const x = Math.floor((screenX - rect.left - this.camera.x) / cellSize);
    const y = Math.floor((screenY - rect.top - this.camera.y) / cellSize);

    return { x, y };
  }

  _getPreviewCells(gridX, gridY, card) {
    const quadrants = rotateQuadrants(card.quadrants, card.rotation || 0);

    const positions = [
      { gridX: gridX, gridY: gridY },
      { gridX: gridX + 1, gridY: gridY },
      { gridX: gridX, gridY: gridY + 1 },
      { gridX: gridX + 1, gridY: gridY + 1 }
    ];

    return quadrants.map((quad, i) => ({
      ...positions[i],
      type: quad.type,
      bonus: quad.bonus
    }));
  }

  _handleMouseDown(e) {
    if (e.button === 2) {
      if (this._draggingCard) {
        e.preventDefault();
        const rotation = ((this._draggingCard.rotation || 0) + 90) % 360;
        this._draggingCard.rotation = rotation;
        if (this._dragPosition) {
          this._previewCells = this._getPreviewCells(this._dragPosition.x, this._dragPosition.y, this._draggingCard);
        }
        this.dispatchEvent(new CustomEvent('card-rotate', {
          detail: { card: this._draggingCard },
          bubbles: true,
          composed: true
        }));
        return;
      } else if (this._draggingSpecialBuilding) {
        e.preventDefault();
        this._specialBuildingRotation = (this._specialBuildingRotation + 90) % 360;
        this._draggingSpecialBuilding.rotation = this._specialBuildingRotation;
        if (this._dragPosition) {
          this._previewCells = this._getSpecialBuildingPreviewCells(this._dragPosition.x, this._dragPosition.y, this._draggingSpecialBuilding);
        }
        this.dispatchEvent(new CustomEvent('special-building-rotate', {
          detail: { building: this._draggingSpecialBuilding, rotation: this._specialBuildingRotation },
          bubbles: true,
          composed: true
        }));
        return;
      }
    }

    if (e.button === 2 || e.button === 1) {
      e.preventDefault();
      this._isPanning = true;
      this._panStart = { x: e.clientX, y: e.clientY };
      this._cameraStart = { x: this.camera?.x || 0, y: this.camera?.y || 0 };
      this._targetCamera = { x: this.camera?.x || 0, y: this.camera?.y || 0, zoom: this.camera?.zoom || 1 };
      this.classList.add('panning');
    } else if (e.button === 0) {
      const gridPos = this._screenToGrid(e.clientX, e.clientY);
      const cell = this.grid?.get(gridPos.x, gridPos.y);
      if (cell) {
        e.preventDefault();
        this.dispatchEvent(new CustomEvent('cell-selected', {
          detail: { cell: cell },
          bubbles: true,
          composed: true
        }));
        return;
      }
    }
  }

  _handleMouseMove(e) {
    if (this._isPanning) {
      const dx = e.clientX - this._panStart.x;
      const dy = e.clientY - this._panStart.y;

      if (!this._targetCamera) {
        this._targetCamera = { ...this.camera };
      }
      this._targetCamera.x = this._cameraStart.x + dx;
      this._targetCamera.y = this._cameraStart.y + dy;
      this.dispatchEvent(new CustomEvent('camera-change', {
        detail: { camera: this.camera },
        bubbles: true,
        composed: true
      }));
    }

    if (this._draggingCard) {
      const gridPos = this._screenToGrid(e.clientX, e.clientY);
      this._dragPosition = gridPos;
      this._previewCells = this._getPreviewCells(gridPos.x, gridPos.y, this._draggingCard);
      this._wheelRotationBuffer = 0;
    } else if (this._draggingSpecialBuilding) {
      const gridPos = this._screenToGrid(e.clientX, e.clientY);
      this._dragPosition = gridPos;
      this._previewCells = this._getSpecialBuildingPreviewCells(gridPos.x, gridPos.y, this._draggingSpecialBuilding);
    } else if (!this._isPanning && !this._draggingCard) {
      const gridPos = this._screenToGrid(e.clientX, e.clientY);
      const cell = this.grid?.get(gridPos.x, gridPos.y);
      if (cell) {
        this._hoveredCell = { x: gridPos.x, y: gridPos.y, cell };
      }
    }
  }

  _handleMouseUp(e) {
    if (this._isPanning) {
      this._isPanning = false;
      this.classList.remove('panning');
      return;
    }

    if (e.button !== 0) return;

    if (this._draggingCard && this._dragPosition) {
      const gridX = this._dragPosition.x;
      const gridY = this._dragPosition.y;

      this.dispatchEvent(new CustomEvent('card-placed', {
        detail: {
          card: this._draggingCard,
          gridX: gridX,
          gridY: gridY
        },
        bubbles: true,
        composed: true
      }));

      this._draggingCard = null;
      this._dragPosition = null;
      this._previewCells = [];
    } else if (this._draggingSpecialBuilding && this._dragPosition) {
      const gridX = this._dragPosition.x;
      const gridY = this._dragPosition.y;

      if (this._canPlaceSpecialBuilding(gridX, gridY, this._draggingSpecialBuilding)) {
        if (this._draggingSpecialBuilding.id === 'town_hall') {
          this.dispatchEvent(new CustomEvent('town-hall-placed', {
            detail: {
              buildingId: this._draggingSpecialBuilding.id,
              gridX: gridX,
              gridY: gridY
            },
            bubbles: true,
            composed: true
          }));
        }

        this.dispatchEvent(new CustomEvent('special-building-placed', {
          detail: {
            buildingId: this._draggingSpecialBuilding.id,
            gridX: gridX,
            gridY: gridY,
            rotation: this._specialBuildingRotation
          },
          bubbles: true,
          composed: true
        }));
      }

      this._draggingSpecialBuilding = null;
      this._dragPosition = null;
      this._previewCells = [];
    }
  }

  _handleWheel(e) {
    e.preventDefault();

    const zoomFactor = 1.1;
    const oldZoom = this.camera?.zoom || 1;
    let newZoom;

    if (e.deltaY < 0) {
      newZoom = Math.min(3, oldZoom * zoomFactor);
    } else {
      newZoom = Math.max(0.2, oldZoom / zoomFactor);
    }

    if (!this._targetCamera) {
      this._targetCamera = { ...this.camera };
    }
    this._targetCamera.zoom = newZoom;

    const rect = this.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomRatio = newZoom / oldZoom;
    this._targetCamera.x = mouseX - (mouseX - this.camera.x) * zoomRatio;
    this._targetCamera.y = mouseY - (mouseY - this.camera.y) * zoomRatio;

    this.dispatchEvent(new CustomEvent('camera-change', {
      detail: { camera: this.camera },
      bubbles: true,
      composed: true
    }));
  }

  _handleContextMenu(e) {
    e.preventDefault();
  }

  handleCardDragStart(card) {
    this._draggingCard = card;
    this._previewCells = [];
    this._wheelRotationBuffer = 0;
  }

  handleCardDragEnd() {
    this._draggingCard = null;
    this._dragPosition = null;
    this._previewCells = [];
  }

  handleSpecialBuildingDragStart(building) {
    this._draggingSpecialBuilding = building;
    this._specialBuildingRotation = building.rotation || 0;
    this._previewCells = [];
    this._wheelRotationBuffer = 0;
  }

  handleSpecialBuildingDragEnd() {
    this._draggingSpecialBuilding = null;
    this._dragPosition = null;
    this._previewCells = [];
  }

  _getSpecialBuildingPreviewCells(gridX, gridY, building) {
    const matrix = building.matrix || SPECIAL_BUILDINGS[building.id]?.matrix || [[1]];
    const result = rotateMatrix(matrix, this._specialBuildingRotation);

    const cells = [];
    for (let r = 0; r < result.length; r++) {
      for (let c = 0; c < result[r].length; c++) {
        if (result[r][c]) {
          cells.push({ gridX: gridX + c, gridY: gridY + r });
        }
      }
    }
    return cells;
  }

  _canPlaceSpecialBuilding(gridX, gridY, building) {
    const matrix = building.matrix || SPECIAL_BUILDINGS[building.id]?.matrix || [[1]];
    const result = rotateMatrix(matrix, this._specialBuildingRotation);

    for (let r = 0; r < result.length; r++) {
      for (let c = 0; c < result[r].length; c++) {
        if (!result[r][c]) continue;
        const cellKey = `${gridX + c},${gridY + r}`;
        if (this.grid?.cells.has(cellKey) || this.grid?.specialBuildingsCells.has(cellKey)) {
          return false;
        }
      }
    }
    return true;
  }

  render() {
    return html`
      <div
        class="grid-container ${this._isPanning ? 'panning' : ''}"
        @mousedown=${this._handleMouseDown}
        @mousemove=${this._handleMouseMove}
        @mouseup=${this._handleMouseUp}
        @wheel=${this._handleWheel}
        @contextmenu=${this._handleContextMenu}
      >
        <canvas></canvas>
      </div>
    `;
  }
}

customElements.define('grid-view', GridView);