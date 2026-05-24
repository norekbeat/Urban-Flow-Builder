import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES, achievements } from '../game/Achievements.js';
import { getIcon } from '../assets/GameIcons.js';

export class AchievementsPanel extends LitElement {
  static properties = {
    visible: { type: Boolean },
    selectedCategory: { type: String, state: true },
    stats: { type: Object, state: true },
    metaProgression: { type: Object, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 9000;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      pointer-events: auto;
      z-index: 0;
    }

    .panel {
      position: relative;
      background: white;
      border-radius: 16px;
      width: 90%;
      max-width: 800px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      z-index: 1;
      pointer-events: auto;
    }

    .header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-title {
      font-size: 20px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .close-btn {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 8px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: white;
      font-size: 20px;
      transition: background 0.2s;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .level-badge {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border-radius: 12px;
      padding: 12px 16px;
      text-align: center;
    }

    .level-label {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      opacity: 0.9;
    }

    .level-value {
      font-size: 24px;
      font-weight: 700;
    }

    .xp-bar-container {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 8px 12px;
      margin-top: 8px;
    }

    .xp-bar {
      height: 8px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      overflow: hidden;
    }

    .xp-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
      transition: width 0.5s ease;
    }

    .xp-text {
      font-size: 10px;
      margin-top: 4px;
      opacity: 0.8;
    }

    .categories {
      display: flex;
      gap: 8px;
      padding: 16px 24px;
      background: #f7fafd;
      overflow-x: auto;
      border-bottom: 1px solid #e9ecef;
    }

    .category-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 20px;
      background: white;
      color: #6c757d;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .category-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
    }

    .category-btn.active {
      color: white;
    }

    .achievements-list {
      flex: 1;
      overflow-y: auto;
      padding: 16px 24px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 12px;
      align-content: start;
    }

    .achievement-card {
      background: #f7fafd;
      border-radius: 12px;
      padding: 16px;
      display: flex;
      gap: 12px;
      border: 2px solid transparent;
      transition: all 0.2s;
    }

    .achievement-card:hover {
      border-color: #e9ecef;
      transform: translateY(-2px);
    }

    .achievement-card.locked {
      opacity: 0.6;
    }

    .achievement-card.unlocked {
      border-color: #f59e0b;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(245, 158, 11, 0.1) 100%);
    }

    .achievement-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: #e9ecef;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }

    .achievement-icon svg {
      width: 32px;
      height: 32px;
    }

    .achievement-card.unlocked .achievement-icon {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }

    .achievement-info {
      flex: 1;
      min-width: 0;
    }

    .achievement-name {
      font-size: 14px;
      font-weight: 700;
      color: #181c1e;
      margin-bottom: 4px;
    }

    .achievement-description {
      font-size: 12px;
      color: #6c757d;
      margin-bottom: 8px;
    }

    .achievement-progress {
      height: 4px;
      background: #e9ecef;
      border-radius: 2px;
      overflow: hidden;
    }

    .achievement-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
      transition: width 0.3s ease;
    }

    .achievement-reward {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #f59e0b;
      font-weight: 600;
      margin-top: 6px;
    }

    .next-achievement-hint {
      background: linear-gradient(135deg, #4361ee 0%, #3651d4 100%);
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      margin: 0 24px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .hint-icon {
      font-size: 24px;
    }

    .hint-text {
      flex: 1;
    }

    .hint-title {
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 2px;
    }

    .hint-description {
      font-size: 12px;
      opacity: 0.9;
    }

    .achievement-card .hint-tip {
      display: none;
      font-size: 11px;
      color: #4361ee;
      margin-top: 6px;
      font-style: italic;
    }

    .achievement-card.locked .hint-tip {
      display: block;
    }

    @media (max-width: 600px) {
      .panel {
        width: 95%;
        max-height: 90vh;
      }

      .achievements-list {
        grid-template-columns: 1fr;
      }
    }
  `;

  constructor() {
    super();
    this.visible = false;
    this.selectedCategory = 'milestone';
    this.stats = {};
    this.metaProgression = {};
    this._boundAchievementsHandler = () => this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('achievements-unlocked', this._boundAchievementsHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('achievements-unlocked', this._boundAchievementsHandler);
  }

  _handleClose() {
    this.visible = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  _handleCategoryClick(categoryKey) {
    this.selectedCategory = categoryKey;
  }

  _getCategoryIcon(categoryKey) {
    const iconMap = {
      milestone: 'cat_milestone',
      economy: 'cat_economy',
      population: 'cat_population',
      zones: 'cat_zones',
      upgrades: 'cat_upgrades',
      challenges: 'cat_challenges',
      luck: 'cat_luck',
      prestige: 'cat_prestige',
      collection: 'cat_collection',
      special: 'cat_special'
    };
    return unsafeHTML(getIcon(iconMap[categoryKey] || 'cat_milestone'));
  }

  _getAchievementsForCategory(categoryKey) {
    const category = ACHIEVEMENT_CATEGORIES[categoryKey];
    if (!category) return [];

    return category.achievements.map(id => {
      const achievement = ACHIEVEMENTS[id];
      const isUnlocked = achievements.unlocked.includes(id);
      const progress = achievements.getProgress(id, this.stats);

      return {
        ...achievement,
        id,
        isUnlocked,
        progress
      };
    });
  }

  _getNextAchievement() {
    const category = ACHIEVEMENT_CATEGORIES[this.selectedCategory];
    if (!category) return null;

    for (const id of category.achievements) {
      if (!achievements.unlocked.includes(id)) {
        return ACHIEVEMENTS[id];
      }
    }
    return null;
  }

  _getUnlockedCount() {
    return achievements.unlocked.length;
  }

  _getTotalCount() {
    return Object.keys(ACHIEVEMENTS).length;
  }

  render() {
    if (!this.visible) {
      return html``;
    }

    const achievements_list = this._getAchievementsForCategory(this.selectedCategory);
    const nextAchievement = this._getNextAchievement();
    const unlockedCount = this._getUnlockedCount();
    const totalCount = this._getTotalCount();
    const levelProgress = this.metaProgression?.getLevelProgress ? this.metaProgression.getLevelProgress() : { level: 1, currentXP: 0, xpNeeded: 100, progressPercent: 0 };

    return html`
      <div class="overlay" @click=${this._handleClose}></div>
      <div class="panel">
        <div class="header">
          <div class="header-title">
            ${unsafeHTML(getIcon('achievements'))} Logros (${unlockedCount}/${totalCount})
          </div>

          <div class="level-badge">
            <div class="level-label">Nivel</div>
            <div class="level-value">${levelProgress.level}</div>
            <div class="xp-bar-container">
              <div class="xp-bar">
                <div class="xp-bar-fill" style="width: ${levelProgress.progressPercent}%"></div>
              </div>
              <div class="xp-text">${levelProgress.currentXP}/${levelProgress.xpNeeded} XP</div>
            </div>
          </div>

          <button class="close-btn" @click=${this._handleClose}>×</button>
        </div>

        <div class="categories">
          ${Object.entries(ACHIEVEMENT_CATEGORIES).map(([key, category]) => {
            const count = achievements.getUnlockedByCategory()[key] || 0;
            const total = category.achievements.length;
            return html`
              <button
                class="category-btn ${this.selectedCategory === key ? 'active' : ''}"
                style="${this.selectedCategory === key ? `background: ${category.color}` : ''}"
                @click=${() => this._handleCategoryClick(key)}
              >
                ${unsafeHTML(this._getCategoryIcon(key))} ${key} (${count}/${total})
              </button>
            `;
          })}
        </div>

        ${nextAchievement ? html`
          <div class="next-achievement-hint">
            <span class="hint-icon">${unsafeHTML(getIcon('target'))}</span>
            <div class="hint-text">
              <div class="hint-title">Siguiente: ${nextAchievement.name}</div>
              <div class="hint-description">${nextAchievement.description}</div>
            </div>
          </div>
        ` : ''}

        <div class="achievements-list">
          ${achievements_list.map(achievement => html`
            <div class="achievement-card ${achievement.isUnlocked ? 'unlocked' : 'locked'}">
              <div class="achievement-icon">${unsafeHTML(getIcon(achievement.icon)) || unsafeHTML(getIcon('trophy'))}</div>
              <div class="achievement-info">
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-description">${achievement.description}</div>
                <div class="achievement-progress">
                  <div class="achievement-progress-fill" style="width: ${achievement.progress}%"></div>
                </div>
                ${achievement.reward?.xp ? html`
                  <div class="achievement-reward">
                    <span>${unsafeHTML(getIcon('sparkle'))}</span>
                    <span>+${achievement.reward.xp} XP</span>
                  </div>
                ` : ''}
                ${!achievement.isUnlocked ? html`
                  <div class="hint-tip">Cómo desbloquear: ${achievement.hint || achievement.description}</div>
                ` : ''}
              </div>
            </div>
          `)}
        </div>
      </div>
    `;
  }
}

customElements.define('achievements-panel', AchievementsPanel);