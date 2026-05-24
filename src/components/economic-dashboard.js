import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { getIcon } from '../assets/GameIcons.js';
import { ZONE_TYPES } from '../game/Terrain.js';

export class EconomicDashboard extends LitElement {
  static properties = {
    gameState: { type: Object, hasChanged: () => true },
    statistics: { type: Object, hasChanged: () => true },
    eventScheduler: { type: Object, hasChanged: () => true },
    collectionSystem: { type: Object, hasChanged: () => true },
    demand: { type: Object, hasChanged: () => true },
    upgrades: { type: Object, hasChanged: () => true },
    prestige: { type: Object, hasChanged: () => true },
    _selectedTimeframe: { type: String, state: true },
    _hoveredSection: { type: String, state: true },
  };

  static styles = css`
    .dashboard {
      background: var(--bg-card);
      color: var(--text-main);
      padding: 14px;
      font-family: var(--font-sans);
      font-size: 13px;
      line-height: 1.4;
      box-sizing: border-box;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
    }

    .section {
      margin-bottom: 16px;
      background: var(--neutral-50);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 12px;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--text-muted);
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-color);
      user-select: none;
    }

    .section-title svg {
      width: 14px;
      height: 14px;
      fill: currentColor;
    }

    .ledger-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 10px;
      margin: 4px 0;
      border-left: 3px solid var(--border-color);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      background: var(--neutral-50);
      transition: background var(--transition-fast) ease;
    }

    .ledger-row:hover {
      background: var(--neutral-100);
    }

    .ledger-row.income {
      border-left-color: var(--secondary);
    }

    .ledger-row.expense {
      border-left-color: var(--danger);
    }

    .ledger-row.bonus {
      border-left-color: var(--primary);
    }

    .ledger-row.penalty {
      border-left-color: var(--warning);
    }

    .ledger-label {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text-main);
    }

    .ledger-label svg {
      width: 12px;
      height: 12px;
      fill: currentColor;
      opacity: 0.7;
    }

    .ledger-value {
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }

    .ledger-value.positive {
      color: var(--secondary);
    }

    .ledger-value.negative {
      color: var(--danger);
    }

    .ledger-value.neutral {
      color: var(--text-muted);
    }

    .ledger-value.bonus {
      color: var(--primary);
    }

    .balance-summary {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;
    }

    .balance-box {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 10px 8px;
      text-align: center;
    }

    .balance-box.total-income {
      border-color: var(--secondary);
      box-shadow: 0 0 10px var(--secondary-glow);
    }

    .balance-box.total-expense {
      border-color: var(--danger);
      box-shadow: 0 0 10px var(--danger-glow);
    }

    .balance-box.net-balance {
      border-color: var(--primary);
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .balance-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .balance-value {
      font-size: 15px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .balance-box.total-income .balance-value {
      color: var(--secondary);
    }

    .balance-box.total-expense .balance-value {
      color: var(--danger);
    }

    .balance-box.net-balance .balance-value {
      color: var(--primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 10px 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: border-color var(--transition-fast) ease, box-shadow var(--transition-fast) ease;
    }

    .stat-card:hover {
      border-color: var(--primary);
      box-shadow: 0 2px 8px var(--primary-glow);
    }

    .stat-icon {
      width: 28px;
      height: 28px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(67, 97, 238, 0.08);
      border-radius: var(--radius-sm);
    }

    .stat-icon svg {
      width: 14px;
      height: 14px;
      fill: var(--primary);
    }

    .stat-info {
      flex: 1;
      min-width: 0;
    }

    .stat-label {
      font-size: 9px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .stat-value {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-main);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .demand-section {
      margin-top: 12px;
    }

    .demand-bar-container {
      margin-bottom: 10px;
    }

    .demand-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }

    .demand-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--text-main);
    }

    .demand-label svg {
      width: 12px;
      height: 12px;
      fill: currentColor;
    }

    .demand-value {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
    }

    .demand-bar {
      height: 6px;
      background: var(--neutral-200);
      border-radius: var(--radius-xs);
      overflow: hidden;
    }

    .demand-fill {
      height: 100%;
      border-radius: var(--radius-xs);
      transition: width 0.3s ease;
    }

    .demand-fill.low {
      background: linear-gradient(90deg, var(--danger) 0%, var(--warning) 100%);
    }

    .demand-fill.medium {
      background: linear-gradient(90deg, var(--warning) 0%, #d29922 100%);
    }

    .demand-fill.high {
      background: linear-gradient(90deg, #d29922 0%, var(--secondary) 100%);
    }

    .demand-fill.satisfied {
      background: linear-gradient(90deg, var(--secondary) 0%, #56d364 100%);
    }

    .demand-fill.overcapacity {
      background: linear-gradient(90deg, var(--primary) 0%, var(--neutral-500) 100%);
    }

    .effects-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .effect-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
      background: var(--neutral-50);
      border: 1px solid var(--primary);
      border-radius: var(--radius-full);
      font-size: 11px;
      color: var(--primary);
      transition: all var(--transition-fast) ease;
    }

    .effect-badge:hover {
      background: var(--neutral-100);
      transform: translateY(-1px);
    }

    .effect-badge svg {
      width: 10px;
      height: 10px;
      fill: currentColor;
    }

    .effect-badge.negative {
      background: var(--neutral-50);
      border-color: var(--danger);
      color: var(--danger);
    }

    .effect-badge.positive {
      background: var(--neutral-50);
      border-color: var(--secondary);
      color: var(--secondary);
    }

    .effect-badge.neutral {
      background: var(--neutral-50);
      border-color: var(--primary);
      color: var(--primary);
    }

    .effect-timer {
      font-size: 10px;
      opacity: 0.8;
      font-variant-numeric: tabular-nums;
    }

    .chart-container {
      margin-top: 12px;
      background: var(--neutral-50);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 10px;
    }

    .chart-title {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .chart-canvas {
      width: 100%;
      height: 120px;
      display: block;
    }

    .timeframe-selector {
      display: flex;
      gap: 6px;
      margin-bottom: 12px;
    }

    .timeframe-btn {
      padding: 4px 10px;
      background: var(--neutral-100);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xs);
      color: var(--text-muted);
      font-size: 11px;
      cursor: pointer;
      transition: all var(--transition-fast) ease;
    }

    .timeframe-btn:hover {
      background: var(--neutral-200);
      color: var(--text-main);
    }

    .timeframe-btn.active {
      background: var(--primary);
      border-color: var(--primary);
      color: var(--text-inverse);
    }

    .multiplier-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      padding: 4px 0;
      border-bottom: 1px dashed var(--border-color);
    }

    .multiplier-row:last-child {
      border-bottom: none;
    }

    .multiplier-label {
      color: var(--text-muted);
    }

    .multiplier-value {
      color: var(--primary);
      font-weight: 500;
    }

    .multiplier-value.positive {
      color: var(--secondary);
    }

    .multiplier-value.negative {
      color: var(--danger);
    }

    .tooltip {
      position: fixed;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 8px 12px;
      font-size: 12px;
      color: var(--text-main);
      pointer-events: none;
      z-index: 1000;
      max-width: 200px;
      box-shadow: var(--shadow-lg);
    }

    .no-data {
      text-align: center;
      padding: 20px;
      color: var(--text-muted);
      font-size: 12px;
    }
  `;

  constructor() {
    super();
    this.gameState = {};
    this.statistics = {};
    this.eventScheduler = null;
    this.collectionSystem = null;
    this.demand = {};
    this.upgrades = {};
    this.prestige = {};
    this._selectedTimeframe = '1h';
    this._hoveredSection = null;
  }

  firstUpdated() {
    setTimeout(() => this._initCharts(), 100);
  }

  updated(changedProperties) {
    if (changedProperties.has('gameState') || changedProperties.has('_selectedTimeframe')) {
      setTimeout(() => this._updateCharts(), 100);
    }
  }

  _getZoneCounts() {
    const counts = {
      residential: 0,
      commerce: 0,
      industry: 0,
      park: 0,
      empty: 0
    };

    if (!this.gameState?.grid) {
      return counts;
    }

    const grid = this.gameState.grid;
    const cells = grid.getAllCells ? grid.getAllCells() : [];
    for (const cell of cells) {
      if (cell && cell.type && cell.type !== 'empty') {
        const zoneType = cell.type;
        if (counts.hasOwnProperty(zoneType)) {
          counts[zoneType]++;
        } else {
          counts[zoneType] = (counts[zoneType] || 0) + 1;
        }
      } else {
        counts.empty++;
      }
    }

    return counts;
  }

  _calculateBaseIncome() {
    const counts = this._getZoneCounts();
    const income = {
      residential: 0,
      commerce: 0,
      industry: 0,
      park: 0,
      total: 0
    };

    const residentialPerZone = ZONE_TYPES.residential?.taxContribution || 1.0;
    const commercePerZone = ZONE_TYPES.commerce?.taxContribution || 3.0;
    const industryPerZone = ZONE_TYPES.industry?.taxContribution || 1.8;
    const parkPerZone = ZONE_TYPES.park?.happinessContribution || 1;

    income.residential = counts.residential * residentialPerZone;
    income.commerce = counts.commerce * commercePerZone;
    income.industry = counts.industry * industryPerZone;
    income.park = counts.park * parkPerZone;

    income.total = income.residential + income.commerce + income.industry + income.park;

    return income;
  }

  _calculateIncomeMultipliers() {
    const multipliers = {
      tax: 1.0,
      adjacency: 1.0,
      prestige: 1.0,
      event: 1.0,
      collection: 1.0,
      upgrade: 1.0,
      total: 1.0
    };

    const taxRateLevel = this.upgrades?.taxRate || 0;
    multipliers.tax = 1 + taxRateLevel * 0.20;

    const adjacencyBonusLevel = this.upgrades?.adjacencyBonus || 0;
    multipliers.adjacency = 1 + adjacencyBonusLevel * 0.15;

    if (this.prestige?.multiplier) {
      multipliers.prestige = this.prestige.multiplier;
    }

    if (this.eventScheduler) {
      const incomeMultiplier = this.eventScheduler.getActiveEffect ? this.eventScheduler.getActiveEffect('incomeMultiplier') : null;
      if (incomeMultiplier && incomeMultiplier !== 1) {
        multipliers.event = incomeMultiplier;
      }
    }

    if (this.collectionSystem?.getActiveBonuses) {
      const bonuses = this.collectionSystem.getActiveBonuses();
      for (const bonus of bonuses) {
        if (bonus.type === 'income' || bonus.type === 'all' || bonus.type === 'incomeMultiplier') {
          multipliers.collection = 1 + (bonus.value > 1 ? bonus.value * 0.01 : bonus.value);
          break;
        }
      }
    }

    if (this.upgrades?.incomeBonus) {
      multipliers.upgrade = 1 + (this.upgrades.incomeBonus * 0.05);
    }

    multipliers.total = multipliers.tax * multipliers.adjacency * multipliers.prestige *
                         multipliers.event * multipliers.collection * multipliers.upgrade;

    return multipliers;
  }

  _calculatePenalties() {
    const penalties = {
      decayRate: 0.05,
      disasterRisk: 0.20,
      corruptionChance: 0.02,
      decayCost: 0,
      disasterCost: 0,
      corruptionCost: 0,
      total: 0
    };

    const warehouseLevel = this.upgrades?.warehouse || 0;
    penalties.decayRate = Math.max(0.02, 0.05 - (warehouseLevel * 0.015));

    const disasterInsuranceLevel = this.upgrades?.disasterInsurance || 0;
    penalties.disasterRisk = disasterInsuranceLevel > 0 ? 0.0 : 0.20;

    const cellCount = this.gameState?.grid?.getAllCells ? this.gameState.grid.getAllCells().length : 0;
    penalties.corruptionChance = 0.02 + (cellCount * 0.00005);
    const antiCorruptionLevel = this.upgrades?.antiCorruption || 0;
    if (antiCorruptionLevel > 0) {
      penalties.corruptionChance *= 0.5;
    }

    const baseIncome = this._calculateBaseIncome();
    const cardCount = this.gameState?.hand?.length || 0;

    penalties.decayCost = cardCount * baseIncome.total * penalties.decayRate * 0.1;
    penalties.disasterCost = baseIncome.total * penalties.disasterRisk * 0.15;
    penalties.corruptionCost = baseIncome.total * penalties.corruptionChance * 0.2;

    penalties.total = penalties.decayCost + penalties.disasterCost + penalties.corruptionCost;

    return penalties;
  }

  _getActiveEffects() {
    const effects = [];

    if (this.eventScheduler) {
      const activeEvents = this.eventScheduler.getActiveEvents ? this.eventScheduler.getActiveEvents() : (this.eventScheduler.activeEvents || []);
      for (const event of activeEvents) {
        effects.push({
          id: event.id,
          name: event.name || event.title || 'Event',
          type: event.positive !== false ? 'positive' : 'negative',
          remaining: event.remainingTime || event.duration || 0,
          icon: 'event'
        });
      }

      const happinessMultiplier = this.eventScheduler.getActiveEffect ? this.eventScheduler.getActiveEffect('happinessMultiplier') : null;
      if (happinessMultiplier && happinessMultiplier !== 1) {
        effects.push({
          id: 'happiness-multiplier',
          name: 'Happiness Boost',
          type: 'positive',
          remaining: 0,
          icon: 'happiness'
        });
      }
    }

    if (this.collectionSystem?.getActiveBonuses) {
      const bonuses = this.collectionSystem.getActiveBonuses();
      for (const bonus of bonuses) {
        if (bonus.type === 'income' || bonus.type === 'incomeMultiplier') {
          effects.push({
            id: 'collection-bonus',
            name: 'Collection Bonus',
            type: 'positive',
            remaining: this.collectionSystem.bonusTimeRemaining || 0,
            icon: 'collection'
          });
          break;
        }
      }
    } else if (this.collectionSystem?.activeBonus > 0) {
      effects.push({
        id: 'collection-bonus',
        name: 'Collection Bonus',
        type: 'positive',
        remaining: this.collectionSystem.bonusTimeRemaining || 0,
        icon: 'collection'
      });
    }

    if (this.collectionSystem?.corruptionLevel > 0) {
      effects.push({
        id: 'corruption',
        name: 'Corruption Active',
        type: 'negative',
        remaining: 0,
        icon: 'corruption'
      });
    }

    if (this.upgrades?.activeBoost) {
      effects.push({
        id: 'upgrade-boost',
        name: 'Upgrade Boost',
        type: 'positive',
        remaining: this.upgrades.boostTimeRemaining || 0,
        icon: 'boost'
      });
    }

    return effects;
  }

  _formatNumber(num) {
    if (num === null || num === undefined || isNaN(num)) {
      return '0';
    }

    const absNum = Math.abs(num);

    if (absNum >= 1e12) {
      return (num / 1e12).toFixed(2) + 'T';
    }
    if (absNum >= 1e9) {
      return (num / 1e9).toFixed(2) + 'B';
    }
    if (absNum >= 1e6) {
      return (num / 1e6).toFixed(2) + 'M';
    }
    if (absNum >= 1e3) {
      return (num / 1e3).toFixed(2) + 'K';
    }

    return num.toFixed(2);
  }

  _drawZoneDistributionChart(canvas) {
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.max(10, Math.min(width, height) / 2 - 10);

    if (width < 20 || height < 20) return;

    ctx.clearRect(0, 0, width, height);

    const counts = this._getZoneCounts();
    const total = counts.residential + counts.commerce + counts.industry + counts.park + counts.empty;

    if (total === 0) {
      ctx.fillStyle = '#6C757D';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No zones placed', centerX, centerY);
      return;
    }

    const colors = {
      residential: '#F4A261',
      commerce: '#264653',
      industry: '#6C757D',
      park: '#2A9D8F',
      empty: '#E9ECEF'
    };

    const data = [
      { key: 'residential', value: counts.residential, color: colors.residential },
      { key: 'commerce', value: counts.commerce, color: colors.commerce },
      { key: 'industry', value: counts.industry, color: colors.industry },
      { key: 'park', value: counts.park, color: colors.park },
      { key: 'empty', value: counts.empty, color: colors.empty }
    ].filter(d => d.value > 0);

    let startAngle = -Math.PI / 2;

    data.forEach(segment => {
      const sliceAngle = (segment.value / total) * 2 * Math.PI;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = segment.color;
      ctx.fill();

      startAngle += sliceAngle;
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.fillStyle = '#181C1E';
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total.toString(), centerX, centerY - 6);

    ctx.fillStyle = '#6C757D';
    ctx.font = '9px system-ui';
    ctx.fillText('zones', centerX, centerY + 8);
  }

  _drawIncomeByTypeChart(canvas) {
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;

    if (width < 50 || height < 50) return;
    const padding = { top: 10, right: 10, bottom: 25, left: 35 };

    ctx.clearRect(0, 0, width, height);

    const monthlyMultiplier = 6;
    const income = this._calculateBaseIncome();
    const multipliers = this._calculateIncomeMultipliers();

    const adjustedIncome = {
      residential: income.residential * multipliers.total * monthlyMultiplier,
      commerce: income.commerce * multipliers.total * monthlyMultiplier,
      industry: income.industry * multipliers.total * monthlyMultiplier,
      park: income.park * multipliers.total * monthlyMultiplier
    };

    const data = [
      { label: 'RES', value: adjustedIncome.residential, base: income.residential, color: '#F4A261' },
      { label: 'COM', value: adjustedIncome.commerce, base: income.commerce, color: '#264653' },
      { label: 'IND', value: adjustedIncome.industry, base: income.industry, color: '#6C757D' },
      { label: 'PARK', value: adjustedIncome.park, base: income.park, color: '#2A9D8F' }
    ];

    const maxValue = Math.max(...data.map(d => d.value), 1);
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const barWidth = chartWidth / data.length - 8;

    data.forEach((d, i) => {
      const x = padding.left + i * (chartWidth / data.length) + 4;
      const barHeight = (d.value / maxValue) * chartHeight;
      const y = padding.top + chartHeight - barHeight;

      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, d.color);
      gradient.addColorStop(1, d.color + '80');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 3);
      ctx.fill();

      ctx.fillStyle = '#181C1E';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('$' + this._formatNumber(d.value), x + barWidth / 2, y - 4);

      ctx.fillStyle = '#6C757D';
      ctx.font = '9px system-ui';
      ctx.fillText(d.label, x + barWidth / 2, height - 8);
    });

    if (maxValue < 1) {
      ctx.fillStyle = '#6C757D';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No income yet', width / 2, height / 2);
    }
  }

  _drawFinancialFlowChart(canvas) {
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;

    if (width < 50 || height < 50) return;
    const padding = { top: 10, right: 10, bottom: 25, left: 35 };

    ctx.clearRect(0, 0, width, height);

    const history = this.statistics?.financialHistory || [];
    const displayHistory = history.slice(-20);

    if (displayHistory.length < 2) {
      ctx.fillStyle = '#6C757D';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Collecting data...', width / 2, height / 2);
      return;
    }

    const values = displayHistory.map(h => h.balance);
    const minValue = Math.min(...values, 0);
    const maxValue = Math.max(...values, 1);
    const range = maxValue - minValue || 1;

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const stepX = chartWidth / (displayHistory.length - 1);

    ctx.strokeStyle = '#E9ECEF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
    }
    ctx.stroke();

    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, '#10B98140');
    gradient.addColorStop(1, '#10B98100');

    ctx.beginPath();
    ctx.moveTo(padding.left, height - padding.bottom);
    displayHistory.forEach((v, i) => {
      const x = padding.left + i * stepX;
      const y = padding.top + chartHeight - ((v.balance - minValue) / range) * chartHeight;
      if (i === 0) {
        ctx.lineTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.lineTo(padding.left + (displayHistory.length - 1) * stepX, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    displayHistory.forEach((v, i) => {
      const x = padding.left + i * stepX;
      const y = padding.top + chartHeight - ((v.balance - minValue) / range) * chartHeight;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    ctx.fillStyle = '#6C757D';
    ctx.font = '8px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('$' + this._formatNumber(maxValue), padding.left, padding.top - 2);
    ctx.fillText('$' + this._formatNumber(minValue), padding.left, height - padding.bottom + 12);
  }

  _initCharts() {
    const canvases = this.shadowRoot.querySelectorAll('.chart-canvas');
    canvases.forEach(canvas => {
      const chartType = canvas.dataset.chart;
      if (chartType === 'distribution') {
        this._drawZoneDistributionChart(canvas);
      } else if (chartType === 'income') {
        this._drawIncomeByTypeChart(canvas);
      } else if (chartType === 'flow') {
        this._drawFinancialFlowChart(canvas);
      }
    });
  }

  _updateCharts() {
    requestAnimationFrame(() => this._initCharts());
  }

  _renderFinancialLedger() {
    const monthlyMultiplier = 6;
    const income = this._calculateBaseIncome();
    const multipliers = this._calculateIncomeMultipliers();
    const penalties = this._calculatePenalties();

    const adjustedIncome = {
      residential: income.residential * multipliers.total * monthlyMultiplier,
      commerce: income.commerce * multipliers.total * monthlyMultiplier,
      industry: income.industry * multipliers.total * monthlyMultiplier,
      park: income.park * multipliers.total * monthlyMultiplier
    };
    adjustedIncome.total = adjustedIncome.residential + adjustedIncome.commerce + adjustedIncome.industry + adjustedIncome.park;

    const monthlyMaintenance = (this.gameState?.getSpecialBuildingsMaintenance ? this.gameState.getSpecialBuildingsMaintenance() : 0) * monthlyMultiplier;
    const monthlyDecay = penalties.decayCost * monthlyMultiplier;
    const monthlyDisaster = penalties.disasterCost * monthlyMultiplier;
    const monthlyCorruption = penalties.corruptionCost * monthlyMultiplier;

    const totalIncome = adjustedIncome.total;
    const totalExpense = monthlyDecay + monthlyDisaster + monthlyCorruption + monthlyMaintenance;
    const netBalance = totalIncome - totalExpense;

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('money'))}
          Presupuesto Mensual (30 Días)
        </div>

        <div class="ledger-row income">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('residential'))}
            Impuestos Residencial
          </span>
          <span class="ledger-value positive">+$${this._formatNumber(adjustedIncome.residential)}</span>
        </div>

        <div class="ledger-row income">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('commerce'))}
            Impuestos Comercio
          </span>
          <span class="ledger-value positive">+$${this._formatNumber(adjustedIncome.commerce)}</span>
        </div>

        <div class="ledger-row income">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('industry'))}
            Impuestos Industria
          </span>
          <span class="ledger-value positive">+$${this._formatNumber(adjustedIncome.industry)}</span>
        </div>

        <div class="ledger-row income">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('park'))}
            Impuestos Parques
          </span>
          <span class="ledger-value positive">+$${this._formatNumber(adjustedIncome.park)}</span>
        </div>

        ${multipliers.total > 1.001 ? html`
          <div class="ledger-row bonus">
            <span class="ledger-label">
              ${unsafeHTML(getIcon('boost'))}
              Bono Multiplicador
            </span>
            <span class="ledger-value bonus">+${((multipliers.total - 1) * 100).toFixed(1)}%</span>
          </div>
        ` : ''}

        ${monthlyMaintenance > 0 ? html`
          <div class="ledger-row penalty">
            <span class="ledger-label">
              ${unsafeHTML(getIcon('warehouse'))}
              Mantenimiento Edificios
            </span>
            <span class="ledger-value negative">-$${this._formatNumber(monthlyMaintenance)}</span>
          </div>
        ` : ''}

        <div class="ledger-row penalty">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('decay'))}
            Pérdida por Decadencia
          </span>
          <span class="ledger-value negative">-$${this._formatNumber(monthlyDecay)}</span>
        </div>

        <div class="ledger-row penalty">
          <span class="ledger-label">
            ${unsafeHTML(getIcon('disaster'))}
            Riesgo de Desastres
          </span>
          <span class="ledger-value negative">-$${this._formatNumber(monthlyDisaster)}</span>
        </div>

        ${monthlyCorruption > 0 ? html`
          <div class="ledger-row penalty">
            <span class="ledger-label">
              ${unsafeHTML(getIcon('corruption'))}
              Pérdida por Corrupción
            </span>
            <span class="ledger-value negative">-$${this._formatNumber(monthlyCorruption)}</span>
          </div>
        ` : ''}

        <div class="balance-summary">
          <div class="balance-box total-income">
            <div class="balance-label">Total Ingresos</div>
            <div class="balance-value">$${this._formatNumber(totalIncome)}</div>
          </div>

          <div class="balance-box total-expense">
            <div class="balance-label">Total Gastos</div>
            <div class="balance-value">$${this._formatNumber(totalExpense)}</div>
          </div>

          <div class="balance-box net-balance">
            <div class="balance-label">Balance Neto</div>
            <div class="balance-value ${netBalance >= 0 ? 'positive' : 'negative'}">
              ${netBalance >= 0 ? '+' : ''}$${this._formatNumber(netBalance)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderMultiplierBreakdown() {
    const multipliers = this._calculateIncomeMultipliers();

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('boost'))}
          Income Multipliers
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Tax Rate</span>
          <span class="multiplier-value ${multipliers.tax > 1 ? 'positive' : 'negative'}">
            ${multipliers.tax > 1 ? '+' : ''}${((multipliers.tax - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Adjacency Bonus</span>
          <span class="multiplier-value ${multipliers.adjacency > 1 ? 'positive' : 'negative'}">
            ${multipliers.adjacency > 1 ? '+' : ''}${((multipliers.adjacency - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Prestige Multiplier</span>
          <span class="multiplier-value ${multipliers.prestige > 1 ? 'positive' : 'negative'}">
            ${multipliers.prestige > 1 ? '+' : ''}${((multipliers.prestige - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Event Effects</span>
          <span class="multiplier-value ${multipliers.event > 1 ? 'positive' : multipliers.event < 1 ? 'negative' : 'neutral'}">
            ${multipliers.event > 1 ? '+' : ''}${((multipliers.event - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Collection Bonus</span>
          <span class="multiplier-value ${multipliers.collection > 1 ? 'positive' : 'negative'}">
            ${multipliers.collection > 1 ? '+' : ''}${((multipliers.collection - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row">
          <span class="multiplier-label">Upgrade Bonus</span>
          <span class="multiplier-value ${multipliers.upgrade > 1 ? 'positive' : 'negative'}">
            ${multipliers.upgrade > 1 ? '+' : ''}${((multipliers.upgrade - 1) * 100).toFixed(0)}%
          </span>
        </div>

        <div class="multiplier-row" style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #E9ECEF;">
          <span class="multiplier-label" style="font-weight: 600;">Total Multiplier</span>
          <span class="multiplier-value" style="font-weight: 700; color: #4361EE; font-size: 14px;">
            x${multipliers.total.toFixed(2)}
          </span>
        </div>
      </div>
    `;
  }

  _renderCityStats() {
    const counts = this._getZoneCounts();
    const totalZones = counts.residential + counts.commerce + counts.industry + counts.park;
    const population = this.gameState?.citizens || 0;
    const happiness = this.gameState?.resources?.happiness || 0;
    const money = this.gameState?.resources?.money || 0;
    const totalCardsPlaced = this.statistics?.cardsPlaced || 0;

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('stats'))}
          City Statistics
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('money'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Treasury</div>
              <div class="stat-value">$${this._formatNumber(money)}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('population'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Population</div>
              <div class="stat-value">${this._formatNumber(population)}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('happiness'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Happiness</div>
              <div class="stat-value">${happiness.toFixed(1)}%</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('cards'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Cards Placed</div>
              <div class="stat-value">${totalCardsPlaced}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('residential'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Residential</div>
              <div class="stat-value">${counts.residential}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('commerce'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Commerce</div>
              <div class="stat-value">${counts.commerce}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('industry'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Industry</div>
              <div class="stat-value">${counts.industry}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              ${unsafeHTML(getIcon('park'))}
            </div>
            <div class="stat-info">
              <div class="stat-label">Parks</div>
              <div class="stat-value">${counts.park}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderDemandBars() {
    const demandData = this.demand || {};

    const demands = [
      {
        key: 'housing',
        label: 'Housing Demand',
        current: demandData.housingCurrent || 0,
        max: demandData.housingMax || 100,
        icon: 'residential'
      },
      {
        key: 'retail',
        label: 'Retail Demand',
        current: demandData.retailCurrent || 0,
        max: demandData.retailMax || 100,
        icon: 'commerce'
      },
      {
        key: 'jobs',
        label: 'Jobs Demand',
        current: demandData.jobsCurrent || 0,
        max: demandData.jobsMax || 100,
        icon: 'industry'
      },
      {
        key: 'recreation',
        label: 'Recreation Demand',
        current: demandData.recreationCurrent || 0,
        max: demandData.recreationMax || 100,
        icon: 'park'
      }
    ];

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('demand'))}
          Zone Demand
        </div>

        <div class="demand-section">
          ${demands.map(d => {
            const percentage = d.max > 0 ? (d.current / d.max) * 100 : 0;
            let fillClass = 'low';
            if (percentage >= 90) fillClass = 'overcapacity';
            else if (percentage >= 70) fillClass = 'satisfied';
            else if (percentage >= 40) fillClass = 'high';
            else if (percentage >= 20) fillClass = 'medium';

            return html`
              <div class="demand-bar-container">
                <div class="demand-header">
                  <span class="demand-label">
                    ${unsafeHTML(getIcon(d.icon))}
                    ${d.label}
                  </span>
                  <span class="demand-value">${d.current} / ${d.max}</span>
                </div>
                <div class="demand-bar">
                  <div class="demand-fill ${fillClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                </div>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }

  _renderActiveEffects() {
    const effects = this._getActiveEffects();

    if (effects.length === 0) {
      return html`
        <div class="section">
          <div class="section-title">
            ${unsafeHTML(getIcon('event'))}
            Active Effects
          </div>
          <div class="no-data">No active effects</div>
        </div>
      `;
    }

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('event'))}
          Active Effects
        </div>

        <div class="effects-grid">
          ${effects.map(effect => html`
            <div class="effect-badge ${effect.type}" title="${effect.name}">
              ${unsafeHTML(getIcon(effect.icon))}
              <span>${effect.name}</span>
              ${effect.remaining > 0 ? html`
                <span class="effect-timer">${Math.floor(effect.remaining / 60)}:${(effect.remaining % 60).toString().padStart(2, '0')}</span>
              ` : ''}
            </div>
          `)}
        </div>
      </div>
    `;
  }

  _renderCharts() {
    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('chart'))}
          Analytics
        </div>

        <div class="timeframe-selector">
          <button class="timeframe-btn ${this._selectedTimeframe === '5m' ? 'active' : ''}"
                  @click=${() => { this._selectedTimeframe = '5m'; }}>5m</button>
          <button class="timeframe-btn ${this._selectedTimeframe === '1h' ? 'active' : ''}"
                  @click=${() => { this._selectedTimeframe = '1h'; }}>1h</button>
          <button class="timeframe-btn ${this._selectedTimeframe === '24h' ? 'active' : ''}"
                  @click=${() => { this._selectedTimeframe = '24h'; }}>24h</button>
        </div>

        <div class="chart-container">
          <div class="chart-title">Zone Distribution</div>
          <canvas class="chart-canvas" data-chart="distribution"></canvas>
        </div>

        <div class="chart-container">
          <div class="chart-title">Income by Zone Type</div>
          <canvas class="chart-canvas" data-chart="income"></canvas>
        </div>

        <div class="chart-container">
          <div class="chart-title">Financial Flow</div>
          <canvas class="chart-canvas" data-chart="flow"></canvas>
        </div>
      </div>
    `;
  }

  _renderPrestigeInfo() {
    if (!this.prestige) return '';

    const totalMoneyEarned = this.gameState?.stats?.totalMoneyEarned || 0;
    const cardsPlaced = this.gameState?.stats?.totalCardsPlaced || 0;

    // Calculate next prestige multiplier dynamically matching Economy.js
    const moneyScore = Math.log10(totalMoneyEarned + 1);
    const cardsScore = Math.sqrt(cardsPlaced);
    const nextMultiplier = 1 + (moneyScore * 0.6 + cardsScore * 0.4) * 0.1;

    return html`
      <div class="section">
        <div class="section-title">
          ${unsafeHTML(getIcon('prestige'))}
          Prestige
        </div>

        <div class="ledger-row">
          <span class="ledger-label">Total Earned (All Time)</span>
          <span class="ledger-value neutral">$${this._formatNumber(totalMoneyEarned)}</span>
        </div>

        <div class="ledger-row">
          <span class="ledger-label">Cards Placed (Current Run)</span>
          <span class="ledger-value neutral">${cardsPlaced}</span>
        </div>

        <div class="ledger-row">
          <span class="ledger-label">Current Multiplier</span>
          <span class="ledger-value bonus">x${(this.prestige.multiplier || 1).toFixed(2)}</span>
        </div>

        <div class="ledger-row" style="margin-top: 8px; border-left-color: #a371f7;">
          <span class="ledger-label">Next Prestige Multiplier</span>
          <span class="ledger-value bonus">x${nextMultiplier.toFixed(2)} (+${((nextMultiplier - 1) * 100).toFixed(0)}%)</span>
        </div>
      </div>
    `;
  }

  render() {
    return html`
      <div class="dashboard">
        ${this._renderFinancialLedger()}
        ${this._renderMultiplierBreakdown()}
        ${this._renderCityStats()}
        ${this._renderDemandBars()}
        ${this._renderActiveEffects()}
        ${this._renderPrestigeInfo()}
        ${this._renderCharts()}
      </div>
    `;
  }
}

customElements.define('economic-dashboard', EconomicDashboard);
