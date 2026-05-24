import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { gameState } from '../game/GameState.js';
import { SPECIAL_BUILDINGS } from '../game/SpecialBuildings.js';
import { soundManager } from '../game/SoundManager.js';
import { settingsManager } from '../game/SettingsManager.js';
import { getIcon } from '../assets/GameIcons.js';
import { visualEffects } from '../game/VisualEffects.js';
import './resource-bar.js';
import './grid-view.js';
import './terrain-card.js';
import './shop-panel.js';
import './upgrade-panel.js';
import './stats-panel.js';
import './toast-notifications.js';
import './achievement-notification.js';
import './achievements-panel.js';
import './daily-challenge-panel.js';
import './event-banner.js';
import './collection-panel.js';
import './set-bonus-display.js';
import './compact-stats.js';
import './music-controls.js';
import './tutorial-overlay.js';
import './settings-modal.js';
import './milestone-celebration.js';
import './quick-tips.js';
import './cell-info-popup.js';
import './scratch-card-overlay.js';
import './side-panel-tabs.js';
import './economic-dashboard.js';
import './special-buildings-panel.js';
import './special-building-card.js';
import './synergy-guide-modal.js';

export class AppView extends LitElement {
  static properties = {
    _gameState: { type: Object, state: true },
    _selectedCell: { type: Object, state: true },
    _showAchievementsPanel: { type: Boolean, state: true },
    _showCollectionPanel: { type: Boolean, state: true },
    _scratchCard: { type: Object, state: true },
    _specialBuildingsHand: { type: Array, state: true },
    _showCityNamePrompt: { type: Boolean, state: true },
    _activeScreen: { type: String, state: true },
    _showLoadSlotsModal: { type: Boolean, state: true },
    _showNewCityModal: { type: Boolean, state: true },
    _showStartSettingsModal: { type: Boolean, state: true },
    _activeCitySlots: { type: Array, state: true },
    _startMenuLogs: { type: Array, state: true },
    _startNotification: { type: Object, state: true },
    _showSynergyGuide: { type: Boolean, state: true }
  };

  static styles = css`
    /* --- Start Screen Styles --- */
    .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
    }
    @keyframes flowMove {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
    }
    .flow-gradient-active {
        animation: flowMove 8s infinite linear;
    }
    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
    }
    .terminal-cursor::after {
        content: '_';
        animation: blink 1s infinite;
    }
    @keyframes bounce {
      0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8,0,1,1); }
      50% { transform: translateY(0); animation-timing-function: cubic-bezier(0,0,0.2,1); }
    }
    @keyframes statusPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    .btn-primary-flat {
        background-color: #4361ee;
        color: #ffffff;
        border-bottom: 3px solid #1a3bc8;
        transition: all 0.15s ease-in-out;
        cursor: pointer;
        border-radius: 4px;
        padding: 16px 24px;
        font-weight: bold;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-top: none; border-left: none; border-right: none;
    }
    .btn-primary-flat:hover {
        background-color: #2346d5;
        border-bottom-width: 1px;
        transform: translateY(2px);
    }
    .btn-primary-flat:active {
        transform: translateY(3px);
        border-bottom-width: 0px;
    }
    .btn-secondary-flat {
        background-color: #ffffff;
        border: 1px solid #c4c5d7;
        color: #181c1e;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
        transition: all 0.1s ease-in-out;
        cursor: pointer;
        border-radius: 4px;
        padding: 14px 24px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    .btn-secondary-flat:hover {
        background-color: #ebeef1;
        border-color: #747686;
    }
    
    .start-screen {
      position: relative;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background-color: #f7fafd;
      color: #181c1e;
      font-family: 'Inter', sans-serif;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      user-select: none;
    }
    .start-canvas {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      z-index: 0;
      pointer-events: auto;
      display: block;
    }
    .header-tech {
      position: relative;
      z-index: 10;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      pointer-events: none;
      padding: 24px;
      box-sizing: border-box;
    }
    .header-panel-left {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      border: 1px solid #e5e8eb;
      padding: 12px;
      border-radius: 8px;
      display: flex;
      gap: 16px;
      font-size: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
      pointer-events: auto;
      transition: all 0.3s ease;
    }
    .header-panel-left:hover {
      border-color: #4361ee;
    }
    .status-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background-color: #2a9d8f;
      animation: blink 2s infinite;
    }
    .divider-tech {
      width: 1px; height: 16px; background-color: #c4c5d7;
    }
    .header-panel-right {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      border: 1px solid #e5e8eb;
      padding: 12px;
      border-radius: 8px;
      display: flex;
      gap: 16px;
      font-size: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
      text-align: right;
      pointer-events: auto;
    }

    .main-start {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 32rem;
      margin: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }
    .logo-container {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      padding: 16px 0;
    }
    .logo-bounce-icon {
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(67, 97, 238, 0.1);
      color: #4361ee;
      padding: 10px;
      border-radius: 50%;
      border: 1px solid rgba(67, 97, 238, 0.2);
      animation: bounce 2s infinite;
    }
    .logo-svg-main {
      width: 100%;
      height: 80px;
      filter: drop-shadow(0 4px 3px rgba(0,0,0,0.07));
    }
    .logo-sub {
      font-size: 10px;
      font-family: 'JetBrains Mono', monospace;
      color: #747686;
      text-transform: uppercase;
      letter-spacing: 0.25em;
      border-top: 1px solid #ced4da;
      padding-top: 6px;
      margin-top: 4px;
    }

    .menu-panel {
      width: 100%;
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid #e5e8eb;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
      display: flex;
      flex-direction: column;
      gap: 16px;
      pointer-events: auto;
      box-sizing: border-box;
    }

    .alert-tech-box {
      width: 100%;
      background: #f1f4f7;
      border: 1px solid #ced4da;
      padding: 10px 16px;
      border-radius: 4px;
      font-size: 12px;
      text-align: center;
      color: #444655;
      letter-spacing: 0.025em;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.3s;
      box-sizing: border-box;
    }
    .alert-tech-icon {
      width: 8px; height: 8px; border-radius: 50%;
      background: #4361ee;
    }
    .opacity-0 { opacity: 0; visibility: hidden; }
    .opacity-100 { opacity: 1; visibility: visible; }

    .footer-tech {
      position: relative;
      z-index: 10;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      pointer-events: none;
      padding: 24px;
      box-sizing: border-box;
    }
    .terminal-console {
      background: rgba(0, 0, 0, 0.9);
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #262626;
      font-size: 10px;
      color: #4ade80;
      font-family: 'JetBrains Mono', monospace;
      max-width: 320px;
      width: 288px;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
      user-select: text;
      pointer-events: auto;
      box-sizing: border-box;
    }
    .terminal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #262626;
      padding-bottom: 6px;
      margin-bottom: 8px;
      color: #747686;
    }
    .terminal-logs {
      height: 64px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
      color: #ced4da;
    }
    .terminal-logs::-webkit-scrollbar { width: 4px; }
    .terminal-logs::-webkit-scrollbar-thumb { background: #262626; }

    .footer-controls {
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: auto;
    }
    .controls-pill {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      border: 1px solid #e5e8eb;
      padding: 10px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }
    .controls-btn {
      padding: 6px;
      background: #f1f4f7;
      border-radius: 4px;
      color: #444655;
      cursor: pointer;
      border: none;
      transition: background 0.2s;
    }
    .controls-btn:hover { background: rgba(67, 97, 238, 0.1); }
    .controls-btn.active {
      background: rgba(67, 97, 238, 0.1);
      color: #4361ee;
    }
    .build-version {
      font-size: 9px;
      font-family: 'JetBrains Mono', monospace;
      color: #747686;
      text-align: right;
      padding-right: 4px;
    }

    /* Modal Styles */
    .slots-modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(4px);
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .slots-modal {
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e8eb;
      padding: 24px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
    }
    .slots-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 300px;
      overflow-y: auto;
      margin-bottom: 16px;
    }
    .slot-card {
      border: 1px solid #ced4da;
      border-radius: 6px;
      padding: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .slot-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .slot-name { font-weight: bold; font-size: 14px; color: #181c1e; }
    .slot-stats { font-size: 12px; color: #444655; font-family: monospace; }
    .slot-date { font-size: 10px; color: #747686; }
    .slot-actions { display: flex; gap: 8px; }
    .btn-slot-delete {
      padding: 6px; background: #fff0f0; border: 1px solid #ffcaca; color: #ba1a1a;
      border-radius: 4px; cursor: pointer;
    }
    .btn-slot-load {
      padding: 6px 12px; background: #4361ee; color: #fff; border: none;
      border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: bold;
    }
    .slot-empty {
      font-size: 13px; color: #747686; text-align: center; padding: 24px;
    }
    .new-city-input {
      width: 100%; padding: 10px; font-size: 14px; border-radius: 6px;
      border: 1px solid #ced4da; outline: none; box-sizing: border-box;
    }
    .new-city-input:focus { border-color: #4361ee; }
    .btn-import-json {
      background: none; border: none; color: #4361ee; font-size: 13px; font-weight: 600; cursor: pointer; padding: 0;
    }

    :host {
      display: block;
      width: 100vw;
      height: 100vh;
      font-family: var(--font-sans);
      overflow: hidden;
    }

    .app {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--bg-app);
    }

    .main-area {
      flex: 1;
      display: flex;
      position: relative;
      overflow: hidden;
      min-height: 0;
    }

    .grid-container {
      flex: 1;
      height: 100%;
    }

    .side-panel {
      width: 360px;
      flex-shrink: 0;
      background: var(--bg-sidebar);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow-y: auto;
      border-left: 1px solid var(--border-color);
    }

    .hand-area {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: var(--spacing-sm, 12px);
      padding: var(--spacing-md, 16px);
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      backdrop-filter: blur(var(--glass-blur));
      -webkit-backdrop-filter: blur(var(--glass-blur));
      border-radius: var(--radius-xl);
      box-shadow: var(--glass-shadow);
      z-index: 100;
      max-width: calc(100vw - 400px);
      overflow-x: auto;
      transition: all var(--transition-normal);
    }

    .hand-card {
      flex-shrink: 0;
    }

    .hand-empty {
      color: var(--text-muted);
      font-size: var(--font-size-base);
      text-align: center;
      padding: 20px;
    }

    .prestige-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }

    .prestige-modal {
      background: var(--bg-card);
      border-radius: var(--radius-xl);
      padding: 32px;
      text-align: center;
      max-width: 400px;
      box-shadow: var(--shadow-xl);
      border: 1px solid var(--border-color);
    }

    .prestige-title {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 16px;
    }

    .prestige-description {
      font-size: var(--font-size-base);
      color: var(--text-muted);
      margin-bottom: 24px;
      line-height: 1.5;
    }

    .prestige-button {
      padding: 12px 24px;
      background: var(--warning);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-md);
      font-weight: 600;
      cursor: pointer;
      transition: background var(--transition-fast) ease, transform var(--transition-fast) ease;
      box-shadow: 0 2px 8px var(--warning-glow);
    }

    .prestige-button:hover {
      background: var(--warning-hover);
      transform: translateY(-1px);
    }

    .prestige-button:active {
      transform: translateY(0);
    }

    }

    /* ==========================================================================
       ESTILOS DE LA PÁGINA DE INICIO PREMIUM (URBAN FLOW)
       ========================================================================== */
    .start-screen {
      position: absolute;
      inset: 0;
      width: 100vw;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 24px;
      overflow: hidden;
      box-sizing: border-box;
      background-color: #f7fafd;
      color: #181c1e;
      user-select: none;
      z-index: 1000;
      font-family: 'Inter', sans-serif;
    }

    .start-canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: auto;
      display: block;
    }

    .header-tech {
      position: relative;
      z-index: 10;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: start;
      pointer-events: none;
    }

    .header-panel-left {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid #e5e8eb;
      padding: 12px;
      border-radius: 8px;
      display: flex;
      gap: 16px;
      font-size: 11px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
      pointer-events: auto;
      transition: all 0.25s ease;
    }
    .header-panel-left:hover {
      border-color: #4361ee;
    }

    .status-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background-color: #2a9d8f;
      display: inline-block;
      animation: statusPulse 2s infinite;
    }
    
    @keyframes statusPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', 'Courier New', monospace;
    }

    .header-panel-right {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid #e5e8eb;
      padding: 12px;
      border-radius: 8px;
      display: flex;
      gap: 16px;
      font-size: 11px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
      pointer-events: auto;
      text-align: right;
    }

    .divider-tech {
      width: 1px;
      height: 14px;
      background-color: #c4c5d7;
    }

    .main-start {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 440px;
      margin: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      pointer-events: auto;
    }

    .logo-container {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      padding: 8px 0 16px 0;
    }

    .logo-bounce-icon {
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: rgba(67, 97, 238, 0.1);
      color: #4361ee;
      padding: 10px;
      border-radius: 50%;
      border: 1px solid rgba(67, 97, 238, 0.2);
      animation: logoBounce 2.5s infinite ease-in-out;
    }

    @keyframes logoBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }

    .logo-svg-main {
      width: 100%;
      height: 70px;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.05));
    }

    /* Animación de la máscara de flujo del logo */
    @keyframes flowMove {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }

    .flow-gradient-active {
      animation: flowMove 8s infinite linear;
    }

    .logo-sub {
      font-size: 9px;
      color: #747686;
      text-transform: uppercase;
      letter-spacing: 0.25em;
      border-top: 1px solid #ced4da;
      padding-top: 6px;
      margin-top: 6px;
      font-weight: 600;
    }

    .menu-panel {
      width: 100%;
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid #e5e8eb;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-sizing: border-box;
    }

    .btn-primary-flat {
      background-color: #4361ee;
      color: #ffffff;
      border: none;
      border-bottom: 3px solid #1a3bc8;
      padding: 14px 20px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      letter-spacing: 0.5px;
      transition: all 0.15s ease-in-out;
      font-family: inherit;
    }
    .btn-primary-flat:hover {
      background-color: #2346d5;
      border-bottom-width: 1px;
      transform: translateY(2px);
    }
    .btn-primary-flat:active {
      transform: translateY(3px);
      border-bottom-width: 0px;
    }

    .btn-secondary-flat {
      background-color: #ffffff;
      border: 1px solid #c4c5d7;
      color: #181c1e;
      padding: 12px 20px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
      transition: all 0.1s ease-in-out;
      font-family: inherit;
    }
    .btn-secondary-flat:hover {
      background-color: #ebeef1;
      border-color: #747686;
    }

    .alert-tech-box {
      width: 100%;
      background-color: #f1f4f7;
      border: 1px solid #ced4da;
      padding: 10px 16px;
      border-radius: 6px;
      font-size: 11px;
      text-align: center;
      color: #444655;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: opacity 0.3s ease;
      opacity: 0;
      box-sizing: border-box;
    }

    .alert-tech-icon {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #4361ee;
    }

    .footer-tech {
      position: relative;
      z-index: 10;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: end;
      pointer-events: none;
    }

    .terminal-console {
      background: rgba(0, 0, 0, 0.9);
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #333333;
      font-size: 10px;
      color: #4ef037;
      max-width: 320px;
      width: 280px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
      pointer-events: auto;
      box-sizing: border-box;
    }

    .terminal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #222222;
      padding-bottom: 6px;
      margin-bottom: 8px;
      color: #747686;
      font-weight: bold;
    }

    .terminal-logs {
      height: 72px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .terminal-logs div {
      color: #ced4da;
      line-height: 1.3;
    }

    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
    .terminal-cursor::after {
      content: '_';
      animation: blink 1s infinite;
    }

    .footer-controls {
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: auto;
      align-items: end;
    }

    .controls-pill {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid #e5e8eb;
      padding: 8px 12px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
    }

    .controls-btn {
      background: #f1f4f7;
      border: none;
      cursor: pointer;
      color: #444655;
      padding: 6px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }
    .controls-btn:hover {
      background: rgba(67, 97, 238, 0.1);
      color: #4361ee;
    }

    .controls-btn.active {
      background: rgba(67, 97, 238, 0.15);
      color: #4361ee;
    }

    .build-version {
      font-size: 8px;
      color: #747686;
      padding-right: 4px;
      font-weight: 600;
    }

    /* ESTILOS DE MODALES DE SLOTS */
    .slots-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      z-index: 2100;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .slots-modal {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid #e5e8eb;
      padding: 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
      animation: modalEnter 0.25s ease-out;
      box-sizing: border-box;
      max-width: 420px;
      width: 90%;
    }

    .new-city-input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ced4da;
      border-radius: 6px;
      font-size: 14px;
      font-family: inherit;
      box-sizing: border-box;
      margin-top: 12px;
      outline: none;
    }
    .new-city-input:focus {
      border-color: #4361ee;
    }

    .slots-container {
      max-height: 240px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin: 16px 0;
      padding-right: 4px;
    }

    .slot-empty {
      font-size: 12px;
      color: #747686;
      text-align: center;
      padding: 24px;
      background: #f8f9fa;
      border-radius: 6px;
      border: 1px dashed #ced4da;
    }

    .slot-card {
      background: #f8f9fa;
      border: 1px solid #e5e8eb;
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: all 0.2s ease;
    }
    .slot-card:hover {
      border-color: #4361ee;
      background: #ffffff;
      box-shadow: 0 4px 8px rgba(67, 97, 238, 0.05);
    }

    .slot-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      text-align: left;
    }

    .slot-name {
      font-size: 13px;
      font-weight: 700;
      color: #181c1e;
    }

    .slot-stats {
      font-size: 11px;
      font-weight: 600;
      color: #444655;
    }

    .slot-date {
      font-size: 9px;
      color: #747686;
    }

    .slot-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-slot-load {
      background-color: #4361ee;
      color: white;
      border: none;
      font-size: 11px;
      font-weight: bold;
      padding: 8px 12px;
      border-radius: 4px;
      cursor: pointer;
      transition: background 0.15s ease;
      font-family: inherit;
    }
    .btn-slot-load:hover {
      background-color: #2346d5;
    }

    .btn-slot-delete {
      background-color: #f1f4f7;
      border: 1px solid #c4c5d7;
      color: #ba1a1a;
      font-size: 12px;
      padding: 6px 8px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-slot-delete:hover {
      background-color: #ba1a1a;
      color: white;
      border-color: #ba1a1a;
    }

    .btn-import-json {
      background-color: #ffffff;
      border: 1.5px dashed #4361ee;
      color: #4361ee;
      font-size: 11px;
      font-weight: bold;
      padding: 10px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn-import-json:hover {
      background-color: rgba(67, 97, 238, 0.05);
    }
    /* FIN DE LOS ESTILOS DE LA PÁGINA DE INICIO */
    `;

  constructor() {
    super();
    this._gameState = gameState;
    this._showPrestigeOverlay = false;
    this._showAchievementsPanel = false;
    this._showCollectionPanel = false;
    this._scratchCard = null;
    this._challengeProgress = null;
    this._activeEvents = [];
    this._musicTransitionInterval = null;
    this._lastMusicState = null;
    this._selectedCell = null;
    this._achievedMilestones = new Set();
    this._specialBuildingsHand = [];
    this._showCityNamePrompt = false;

    this._activeScreen = 'start';
    this._showLoadSlotsModal = false;
    this._showNewCityModal = false;
    this._showStartSettingsModal = false;
    this._activeCitySlots = [];
    this._startMenuLogs = [
      "[SYSTEM] Initializing Urban Core...",
      "[SYSTEM] Grid spacing bound to 64px."
    ];
    this._startNotification = { text: '', state: 'info', visible: false };
    this._showSynergyGuide = false;

    // Canvas Engine State
    this._startTrafficDensity = 'medium';
    this._startShowZonedRegions = true;
    this._startShowGridLines = true;
    this._startIsFlowRunning = true;
    this._startCellSize = 64;
    this._startOffsetX = 0;
    this._startOffsetY = 0;
    this._startIsDragging = false;
    this._startStartX = 0;
    this._startStartY = 0;
    this._startStreetLines = [];
    this._startZonedRegions = [];
    this._startTrafficParticles = [];
    this._startLastTime = 0;
    this._startAnimationFrameId = null;
    this._startAudioEnabled = true;

    this._boundDisasterHandler = () => {
      soundManager.playDisasterWarning();
      visualEffects.triggerDisasterEffect();
    };
    this._boundIncomeHandler = () => {
      visualEffects.triggerIncomeEffect();
    };
    this._boundUpgradeHandler = () => {
      visualEffects.triggerUpgradeEffect();
    };
    this._boundDecayHandler = () => soundManager.playIncomeTick();
    this._boundOpenCollectionHandler = () => this._onOpenCollectionPanel();
    this._boundResetTutorialHandler = () => this._onResetTutorial();
    this._boundFullResetHandler = () => this._onFullReset();
    this._boundSpecialBuildingPurchasedHandler = (e) => this._onSpecialBuildingPurchased(e);
    this._boundSpecialBuildingPlacedHandler = (e) => this._onSpecialBuildingPlaced(e);
    this._boundTownHallPlacedHandler = (e) => this._onTownHallPlaced(e);
    this._boundSpecialBuildingRepairHandler = (e) => this._onSpecialBuildingRepair(e);
    this._boundReturnToMenuHandler = () => this._onReturnToMenu();
  }

  connectedCallback() {
    super.connectedCallback();
    gameState.loadGame();
    gameState.subscribe(() => this.requestUpdate());
    this._syncSpecialBuildingsHand();

    const storedMilestones = localStorage.getItem('citybuilder_achieved_milestones');
    if (storedMilestones) {
      try {
        const parsed = JSON.parse(storedMilestones);
        this._achievedMilestones = new Set(parsed);
      } catch (e) {
        this._achievedMilestones = new Set();
      }
    }

    window.addEventListener('disaster-occurred', this._boundDisasterHandler);
    window.addEventListener('decay-occurred', this._boundDecayHandler);
    window.addEventListener('income-tick', this._boundIncomeHandler);
    window.addEventListener('upgrade-purchased', this._boundUpgradeHandler);
    window.addEventListener('open-collection', this._boundOpenCollectionHandler);
    window.addEventListener('reset-tutorial', this._boundResetTutorialHandler);
    window.addEventListener('full-reset', this._boundFullResetHandler);
    window.addEventListener('special-building-purchased', this._boundSpecialBuildingPurchasedHandler);
    window.addEventListener('special-building-placed', this._boundSpecialBuildingPlacedHandler);
    window.addEventListener('town-hall-placed', this._boundTownHallPlacedHandler);
    window.addEventListener('special-building-repair', this._boundSpecialBuildingRepairHandler);
    window.addEventListener('return-to-menu', this._boundReturnToMenuHandler);

    this._updateChallengeProgress();
    this._updateActiveEvents();

    this._challengeInterval = setInterval(() => this._updateChallengeProgress(), 1000);
    this._eventsInterval = setInterval(() => this._updateActiveEvents(), 1000);

    this._startMusicTransition();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('disaster-occurred', this._boundDisasterHandler);
    window.removeEventListener('decay-occurred', this._boundDecayHandler);
    window.removeEventListener('income-tick', this._boundIncomeHandler);
    window.removeEventListener('upgrade-purchased', this._boundUpgradeHandler);
    window.removeEventListener('open-collection', this._boundOpenCollectionHandler);
    window.removeEventListener('reset-tutorial', this._boundResetTutorialHandler);
    window.removeEventListener('full-reset', this._boundFullResetHandler);
    window.removeEventListener('special-building-purchased', this._boundSpecialBuildingPurchasedHandler);
    window.removeEventListener('special-building-placed', this._boundSpecialBuildingPlacedHandler);
    window.removeEventListener('town-hall-placed', this._boundTownHallPlacedHandler);
    window.removeEventListener('special-building-repair', this._boundSpecialBuildingRepairHandler);
    window.removeEventListener('return-to-menu', this._boundReturnToMenuHandler);

    this._cleanupStartCanvas();

    if (this._challengeInterval) clearInterval(this._challengeInterval);
    if (this._eventsInterval) clearInterval(this._eventsInterval);
    if (this._musicTransitionInterval) clearInterval(this._musicTransitionInterval);
  }

  _startMusicTransition() {
    this._musicTransitionInterval = setInterval(() => {
      this._updateMusicState();
    }, 5000);
  }

  _updateMusicState() {
    const gs = this._gameState;
    const currentState = {
      prestige: gs.prestige?.count || 0,
      citizens: gs.citizens || 0,
      cardsPlaced: gs.stats?.cardsPlaced || 0,
      activeEvents: this._activeEvents?.length || 0
    };

    if (JSON.stringify(currentState) !== JSON.stringify(this._lastMusicState)) {
      this._lastMusicState = currentState;
      soundManager.transitionMusic(gs);
    }
  }

  _updateChallengeProgress() {
    if (gameState.dailyChallenges) {
      this._challengeProgress = gameState.dailyChallenges.getChallengeProgress();
      this.requestUpdate();
    }
  }

  _updateActiveEvents() {
    if (gameState.eventScheduler) {
      this._activeEvents = gameState.eventScheduler.getActiveEvents();
      this.requestUpdate();
    }
  }

  _onCardBought(e) {
    // Generate the card first but don't add to hand yet — show scratch overlay
    soundManager.playCardPurchase();
    const card = gameState.peekNextCard(); // preview without consuming
    if (!card) { gameState.buyCard(); return; }

    // Deduct money and prepare card but hold it
    gameState.buyCardPending(); // charges money, sets _pendingCard

    // Get shop button position for fly-in origin
    const shopBtn = e?.target?.shadowRoot?.querySelector?.('.buy-button') ||
                    this.shadowRoot?.querySelector('shop-panel')?.shadowRoot?.querySelector('.buy-button');
    const rect = shopBtn?.getBoundingClientRect() || { left: window.innerWidth - 160, top: window.innerHeight / 2 };

    this._scratchCard = gameState._pendingCard || card;
    this.requestUpdate();

    requestAnimationFrame(() => {
      const overlay = this.shadowRoot?.querySelector('scratch-card-overlay');
      overlay?.show(rect);
    });
  }

  _onScratchComplete(e) {
    // Card revealed — add to hand now
    visualEffects.triggerPurchaseEffect();
    gameState.confirmPendingCard();
    this._scratchCard = null;
    this.requestUpdate();
  }

  _onCardRotate(e) {
    soundManager.playCardRotation();
    const { card } = e.detail;
    gameState.rotateCardInHand(card.id);
  }

  _onCardDragStart(e) {
    const card = e.detail.card;
    const gridView = this.shadowRoot.querySelector('grid-view');
    if (gridView) {
      gridView.handleCardDragStart(card);
    }
  }

  _onCardDragEnd() {
    const gridView = this.shadowRoot.querySelector('grid-view');
    if (gridView) {
      gridView.handleCardDragEnd();
    }
  }

  _onCardPlaced(e) {
    const { card, gridX, gridY } = e.detail;
    soundManager.playCardPlacement();
    gameState.placeCard(card, gridX, gridY);

    const gridView = this.shadowRoot.querySelector('grid-view');
    if (gridView) {
      gridView.handleCardDragEnd();
      gridView.markCellsAsNew(gridX, gridY, card);
      // Calculate screen coordinates for the placed card to trigger visual effect at the correct location
      const gridView = this.shadowRoot?.querySelector('grid-view');
      if (gridView && gridView.camera) {
        const zoom = gridView.camera.zoom || 1;
        const cellSize = (gridView._cellSize || 64) * zoom;
        const offsetX = gridView.camera.x || 0;
        const offsetY = gridView.camera.y || 0;
        // Center of the cell
        const screenX = gridX * cellSize + offsetX + cellSize / 2;
        const screenY = gridY * cellSize + offsetY + cellSize / 2;
        visualEffects.triggerCardPlaceEffect(screenX, screenY);
      } else {
        // Fallback: trigger at default (center of viewport)
        visualEffects.triggerCardPlaceEffect();
      }
    }

    this._checkMilestones();
  }

  _checkMilestones() {
    const stats = this._gameState.stats || {};
    const prestige = this._gameState.prestige || {};

    const milestones = [
      { 
        condition: stats.cardsPlaced === 1, 
        milestone: { icon: 'milestone_first', title: '¡Primera Carta!', subtitle: 'Colocaste tu primera carta' }
      },
      { 
        condition: stats.totalMoneyEarned >= 1000 && !this._hitMilestone('first1k'), 
        milestone: { icon: 'money', title: '¡Rico!', subtitle: 'Ganaste tus primeros $1,000' }
      },
      { 
        condition: this._gameState.citizens >= 100 && !this._hitMilestone('first100citizens'), 
        milestone: { icon: 'milestone_100pop', title: 'Ciudad en Crecimiento', subtitle: 'Alcanzaste 100 ciudadanos' }
      },
      { 
        condition: prestige.count >= 1 && !this._hitMilestone('firstPrestige'), 
        milestone: { icon: 'star', title: '¡Primer Prestigio!', subtitle: 'Reiniciaste tu ciudad para un multiplicador' }
      },
      {
        condition: stats.cardsPlaced > 0 && stats.cardsPlaced % 100 === 0,
        milestone: { icon: 'target', title: `${stats.cardsPlaced} Cartas!`, subtitle: '¡Sigue construyendo!' }
      }
    ];

    for (const m of milestones) {
      if (m.condition) {
        window.dispatchEvent(new CustomEvent('milestone-reached', { detail: m.milestone }));
        visualEffects.triggerMilestoneEffect();
        this._recordMilestone(m.milestone.title);
      }
    }
  }

  _hitMilestone(key) {
    return this._achievedMilestones && this._achievedMilestones.has(key);
  }

  _recordMilestone(key) {
    if (!this._achievedMilestones) this._achievedMilestones = new Set();
    this._achievedMilestones.add(key);
    localStorage.setItem('citybuilder_achieved_milestones', JSON.stringify([...this._achievedMilestones]));
  }

  _onUpgradeBought(e) {
    soundManager.playUpgradePurchase();
    const { upgradeId } = e.detail;
    gameState.buyUpgrade(upgradeId);
  }

  _onPrestigeActivated() {
    soundManager.playPrestige();
    gameState.executePrestige();
    window.dispatchEvent(new CustomEvent('milestone-reached', { 
      detail: { icon: 'star', title: '¡Prestigio!', subtitle: 'Nuevo multiplicador desbloqueado' } 
    }));
  }

  _onExportSave() {
    gameState.exportSave();
  }

  _onImportSave(e) {
    gameState.importSave(e.detail.file);
  }

  _onGameReset() {
    gameState.resetGame();
    this._syncSpecialBuildingsHand();
  }

  _syncSpecialBuildingsHand() {
    const purchased = gameState.specialBuildings?.purchasedIds || [];
    const hand = this._specialBuildingsHand || [];
    for (const id of purchased) {
      if (!hand.find(b => b.id === id)) {
        this._specialBuildingsHand = [...hand, { ...SPECIAL_BUILDINGS[id], rotation: 0 }];
      }
    }
  }

  _onOpenAchievements() {
    this._showAchievementsPanel = true;
    this.requestUpdate();
  }

  _onCloseAchievementsPanel() {
    this._showAchievementsPanel = false;
    this.requestUpdate();
  }

  _onOpenCollectionPanel() {
    this._showCollectionPanel = true;
    this.requestUpdate();
  }

  _onCloseCollectionPanel() {
    this._showCollectionPanel = false;
    this.requestUpdate();
  }

  _onOpenSettings() {
    this.shadowRoot.querySelector('settings-modal')?.setAttribute('open', '');
  }

  _onResetTutorial() {
    settingsManager.resetTutorial();
    window.location.reload();
  }

  _onFullReset() {
    localStorage.clear();
    window.location.reload();
  }

  _onCellSelected(e) {
    this._selectedCell = e.detail.cell;
  }

  _onCloseCellPopup() {
    this._selectedCell = null;
  }

  _onRepairCell(e) {
    const { gridX, gridY } = e.detail;
    const repairCost = 50;
    if ((gameState.resources?.money || 0) >= repairCost) {
      const cell = gameState.grid.get(gridX, gridY);
      if (cell && cell.isCorrupted) {
        gameState.resources.money -= repairCost;
        cell.isCorrupted = false;
        gameState.notify();
      }
    }
    this._selectedCell = null;
  }

  _onSpecialBuildingPurchased(e) {
    const { buildingId } = e.detail;
    gameState.buySpecialBuilding(buildingId);
    const building = { ...SPECIAL_BUILDINGS[buildingId], rotation: 0 };
    this._specialBuildingsHand = [...this._specialBuildingsHand, building];
    this.requestUpdate();
  }

  _onSpecialBuildingPlaced(e) {
    const { buildingId, gridX, gridY } = e.detail;
    const building = this._specialBuildingsHand.find(b => b.id === buildingId);
    if (building) {
      gameState.placeSpecialBuilding(buildingId, gridX, gridY, building.rotation || 0);
      this._specialBuildingsHand = this._specialBuildingsHand.filter(b => b.id !== buildingId);
      this.requestUpdate();
    }
  }

  _onTownHallPlaced(e) {
    this._showCityNamePrompt = true;
    this.requestUpdate();
  }

  _onSpecialBuildingRepair(e) {
    const { buildingId } = e.detail;
    gameState.repairSpecialBuilding(buildingId);
    this.requestUpdate();
  }

  _onCityNameSet(cityName) {
    gameState.specialBuildings.cityName = cityName;
    gameState.specialBuildings.cityNameSet = true;
    this._showCityNamePrompt = false;
    this.requestUpdate();
  }

  _onCloseCityNamePrompt() {
    this._showCityNamePrompt = false;
    this.requestUpdate();
  }

  _getCollectionBonusPercent() {
    if (!gameState.collectionSystem) return 0;
    const bonuses = gameState.collectionSystem.getActiveBonuses();
    let total = 0;
    for (const bonus of bonuses) {
      if (bonus.type === 'income' || bonus.type === 'all') {
        total += bonus.value * 100;
      }
    }
    return total.toFixed(1);
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('_activeScreen')) {
      if (this._activeScreen === 'start') {
        this._initStartCanvas();
      } else {
        this._cleanupStartCanvas();
      }
    }
  }

  firstUpdated() {
    super.firstUpdated();
    if (this._activeScreen === 'start') {
      this._initStartCanvas();
    }
  }

  _onReturnToMenu() {
    if (gameState.cityId) {
      gameState._saveGame();
    }
    this._activeScreen = 'start';
    this.requestUpdate();
  }

  _initStartCanvas() {
    if (this._startTelemetryInterval) clearInterval(this._startTelemetryInterval);
    this._startTelemetryInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        const sysLogsList = [
            "[OK] Distribuidor de recursos e impuestos activo.",
            "[INFO] Probabilidades de cartas fijadas: 50% Común, 2% Legendario.",
            "[OK] Detectado soporte para guardado automático en localStorage.",
            "[SYSTEM] Inicializando variables de RCI y Puzzle espacial.",
            "[INFO] Carga de 12 sets de colección completa.",
            "[SYSTEM] Sistema contra corrupción municipal cargado v1.4",
            "[SYSTEM] Integrando el Ayuntamiento gratuito de 2x2.",
            "[OK] Generación determinista de carreteras por semilla.",
            "[EVENT] Monitoreando eventos de calendario en vivo..."
        ];
        const log = sysLogsList[Math.floor(Math.random() * sysLogsList.length)];
        this._startMenuLogs = [...this._startMenuLogs, log].slice(-20);
        
        // Auto-scroll logic happens after render
        this.requestUpdate();
        setTimeout(() => {
          const container = this.shadowRoot.getElementById('terminal-logs-container');
          if (container) container.scrollTop = container.scrollHeight;
        }, 50);
      }
    }, 4000);

    requestAnimationFrame(() => {
      this._startCanvasEl = this.shadowRoot.getElementById('startMapCanvas');
      if (!this._startCanvasEl) return;
      this._startCtx = this._startCanvasEl.getContext('2d');
      this._resizeStartCanvas();
      
      this._boundResizeStartCanvas = () => this._resizeStartCanvas();
      window.addEventListener('resize', this._boundResizeStartCanvas);
      
      this._startLastTime = performance.now();
      if (this._startAnimationFrameId) cancelAnimationFrame(this._startAnimationFrameId);
      this._renderStartLoop(this._startLastTime);
    });
  }

  _cleanupStartCanvas() {
    if (this._startAnimationFrameId) cancelAnimationFrame(this._startAnimationFrameId);
    if (this._startTelemetryInterval) clearInterval(this._startTelemetryInterval);
    if (this._boundResizeStartCanvas) window.removeEventListener('resize', this._boundResizeStartCanvas);
    this._startAnimationFrameId = null;
  }

  _resizeStartCanvas() {
    if (!this._startCanvasEl) return;
    this._startCanvasEl.width = window.innerWidth;
    this._startCanvasEl.height = window.innerHeight;
    this._generateStartGrid();
  }

  _generateStartGrid() {
    if (!this._startCanvasEl) return;
    const w = this._startCanvasEl.width;
    const h = this._startCanvasEl.height;
    this._startStreetLines = [];
    this._startZonedRegions = [];
    
    const zoneTypes = ['residential', 'park', 'commercial', 'industrial'];
    const colors = {
      residential: '#F4A261', park: '#2A9D8F', commercial: '#264653', industrial: '#6C757D'
    };
    
    const numZones = Math.floor((w * h) / (180000));
    for (let i = 0; i < numZones; i++) {
        const gridX = Math.floor((Math.random() * w) / this._startCellSize) * this._startCellSize;
        const gridY = Math.floor((Math.random() * h) / this._startCellSize) * this._startCellSize;
        const blockWidth = (Math.floor(Math.random() * 3) + 2) * this._startCellSize;
        const blockHeight = (Math.floor(Math.random() * 3) + 2) * this._startCellSize;
        const type = zoneTypes[Math.floor(Math.random() * zoneTypes.length)];

        this._startZonedRegions.push({
            x: gridX, y: gridY, w: blockWidth, h: blockHeight,
            color: colors[type], label: type.toUpperCase()
        });
    }

    for (let y = this._startCellSize; y < h + this._startCellSize * 2; y += this._startCellSize * 3) {
        this._startStreetLines.push({ x1: -this._startCellSize * 5, y1: y, x2: w + this._startCellSize * 5, y2: y, type: 'horizontal' });
    }
    for (let x = this._startCellSize; x < w + this._startCellSize * 2; x += this._startCellSize * 3) {
        this._startStreetLines.push({ x1: x, y1: -this._startCellSize * 5, x2: x, y2: h + this._startCellSize * 5, type: 'vertical' });
    }
    this._spawnStartTrafficParticles();
  }

  _spawnStartTrafficParticles() {
    this._startTrafficParticles = [];
    let targetCount = 30;
    if (this._startTrafficDensity === 'low') targetCount = 15;
    if (this._startTrafficDensity === 'high') targetCount = 60;
    for (let i = 0; i < targetCount; i++) this._addStartTrafficParticle();
  }

  _addStartTrafficParticle() {
    if (this._startStreetLines.length === 0) return;
    const road = this._startStreetLines[Math.floor(Math.random() * this._startStreetLines.length)];
    const direction = Math.random() > 0.5 ? 1 : -1;
    const speed = (Math.random() * 0.8 + 0.4) * direction;

    let px = road.x1, py = road.y1;
    if (road.type === 'horizontal') px = Math.random() * (road.x2 - road.x1) + road.x1;
    else py = Math.random() * (road.y2 - road.y1) + road.y1;

    const colorPalette = ['#4361ee', '#ffd700', '#F4A261', '#ffffff'];
    this._startTrafficParticles.push({
        x: px, y: py, roadRef: road, speed,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
        size: Math.random() * 2 + 1.5, pulse: Math.random() * Math.PI
    });
  }

  _renderStartLoop(timestamp) {
    if (!this._startCanvasEl || this._activeScreen !== 'start') return;
    const delta = timestamp - this._startLastTime;
    this._startLastTime = timestamp;
    const ctx = this._startCtx;
    const w = this._startCanvasEl.width;
    const h = this._startCanvasEl.height;

    ctx.fillStyle = '#f7fafd';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(this._startOffsetX, this._startOffsetY);

    if (this._startShowZonedRegions) {
        this._startZonedRegions.forEach(zone => {
            ctx.fillStyle = zone.color;
            ctx.globalAlpha = 0.07;
            ctx.beginPath();
            ctx.roundRect(zone.x, zone.y, zone.w, zone.h, 4);
            ctx.fill();
            ctx.strokeStyle = zone.color;
            ctx.globalAlpha = 0.15;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = zone.color;
            ctx.globalAlpha = 0.35;
            ctx.font = "9px 'JetBrains Mono', monospace";
            ctx.fillText(zone.label, zone.x + 8, zone.y + 16);
        });
    }

    if (this._startShowGridLines) {
        ctx.strokeStyle = '#CED4DA';
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = 0.25;
        const gridW = w + Math.abs(this._startOffsetX) * 2 + 200;
        const gridH = h + Math.abs(this._startOffsetY) * 2 + 200;
        for (let x = -gridW; x < gridW; x += this._startCellSize) {
            ctx.beginPath(); ctx.moveTo(x, -gridH); ctx.lineTo(x, gridH); ctx.stroke();
        }
        for (let y = -gridH; y < gridH; y += this._startCellSize) {
            ctx.beginPath(); ctx.moveTo(-gridW, y); ctx.lineTo(gridW, y); ctx.stroke();
        }
    }

    ctx.globalAlpha = 0.8;
    this._startStreetLines.forEach(road => {
        ctx.strokeStyle = '#e5e8eb';
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(road.x1, road.y1); ctx.lineTo(road.x2, road.y2); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(road.x1, road.y1); ctx.lineTo(road.x2, road.y2); ctx.stroke();
        ctx.setLineDash([]);
    });

    if (this._startIsFlowRunning) {
        this._startTrafficParticles.forEach(p => {
            if (p.roadRef.type === 'horizontal') {
                p.x += p.speed;
                if (p.x > w + 100) p.x = -100;
                if (p.x < -100) p.x = w + 100;
            } else {
                p.y += p.speed;
                if (p.y > h + 100) p.y = -100;
                if (p.y < -100) p.y = h + 100;
            }
            p.pulse += 0.05;
            const scalePulse = p.size + Math.sin(p.pulse) * 0.5;
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 0.85;
            ctx.beginPath(); ctx.arc(p.x, p.y, scalePulse, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = 0.3;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }

    ctx.restore();
    this._startAnimationFrameId = requestAnimationFrame((t) => this._renderStartLoop(t));
  }

  _onStartCanvasMouseDown(e) {
    this._startIsDragging = true;
    this._startStartX = e.clientX - this._startOffsetX;
    this._startStartY = e.clientY - this._startOffsetY;
    if (this._startCanvasEl) this._startCanvasEl.style.cursor = 'grabbing';
    if (this._startAudioEnabled) soundManager.initAudio();
  }

  _onStartCanvasMouseMove(e) {
    const realX = Math.round((e.clientX - this._startOffsetX) / this._startCellSize * 10) / 10;
    const realY = Math.round((e.clientY - this._startOffsetY) / this._startCellSize * 10) / 10;
    const coordsEl = this.shadowRoot.getElementById('start-mouse-coords');
    if (coordsEl) coordsEl.innerText = `[X: ${realX >= 0 ? '+' : ''}${realX.toFixed(2)}, Y: ${realY >= 0 ? '+' : ''}${realY.toFixed(2)}]`;

    if (this._startIsDragging) {
        this._startOffsetX = e.clientX - this._startStartX;
        this._startOffsetY = e.clientY - this._startStartY;
        const maxPan = 1500;
        this._startOffsetX = Math.max(-maxPan, Math.min(maxPan, this._startOffsetX));
        this._startOffsetY = Math.max(-maxPan, Math.min(maxPan, this._startOffsetY));
    }
  }

  _onStartCanvasMouseUp() {
    this._startIsDragging = false;
    if (this._startCanvasEl) this._startCanvasEl.style.cursor = 'default';
  }

  _showStartNotificationMessage(text, state = 'info') {
    this._startNotification = { text, state, visible: true };
    if (this._startAudioEnabled) soundManager.playSynthBeep(1200, 0.08, 'sine');
    setTimeout(() => {
      this._startNotification = { ...this._startNotification, visible: false };
      this.requestUpdate();
    }, 3000);
    this.requestUpdate();
  }

  _startGameNew() {
    if (this._startAudioEnabled) {
      soundManager.playSynthBeep(523.25, 0.15, 'triangle');
      setTimeout(() => soundManager.playSynthBeep(659.25, 0.15, 'triangle'), 100);
      setTimeout(() => soundManager.playSynthBeep(783.99, 0.3, 'triangle'), 200);
    }
    this._showStartNotificationMessage("¡Fundando una nueva metrópolis! Redireccionando...", "success");
    this._startMenuLogs = [...this._startMenuLogs, "[GAME] Inicializando nueva instancia de simulación urbana..."].slice(-20);
    setTimeout(() => {
      gameState.createNewCity('Nueva Ciudad');
      this._specialBuildingsHand = [];
      this._syncSpecialBuildingsHand();
      this._activeScreen = 'game';
    }, 1000);
    this.requestUpdate();
  }

  _confirmCreateNewCity() {
    gameState.createNewCity('Nueva Ciudad');
    this._showNewCityModal = false;
    this._activeScreen = 'game';
  }

  _openLoadSlotsModal() {
    if (this._startAudioEnabled) soundManager.playSynthBeep(700, 0.05, 'sine');
    this._activeCitySlots = gameState.getCitySlots();
    this._showLoadSlotsModal = true;
  }

  _loadSelectedSlot(slotId) {
    if (this._startAudioEnabled) soundManager.playSynthBeep(900, 0.25, 'sine');
    gameState.loadCitySlot(slotId);
    this._showLoadSlotsModal = false;
    this._activeScreen = 'game';
  }

  _deleteSelectedSlot(slotId) {
    if (confirm('¿Estás seguro de eliminar esta ciudad? Se perderá todo el progreso.')) {
      gameState.deleteCitySlot(slotId);
      this._activeCitySlots = gameState.getCitySlots();
    }
  }

  _triggerFileLoad() {
    this.shadowRoot.getElementById('startFileLoader')?.click();
  }

  _handleStartSaveFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    this._startMenuLogs = [...this._startMenuLogs, `[LOAD] Leyendo plano: ${file.name}`].slice(-20);
    this.requestUpdate();
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            JSON.parse(e.target.result);
            if (this._startAudioEnabled) soundManager.playSynthBeep(900, 0.25, 'sine');
            this._showStartNotificationMessage("Plano técnico cargado con éxito.", "success");
            
            gameState.importSave(file).then(() => {
                if (!gameState.cityId) {
                    gameState.cityId = 'city_imported_' + Date.now();
                }
                gameState.saveCityToList();
                this._showLoadSlotsModal = false;
                this._activeScreen = 'game';
            }).catch(err => {
                this._showStartNotificationMessage("Error al importar la partida", "error");
            });
        } catch (err) {
            if (this._startAudioEnabled) soundManager.playSynthBeep(250, 0.4, 'sawtooth');
            this._showStartNotificationMessage("Error: Estructura del archivo JSON no válida.", "error");
        }
    };
    reader.readAsText(file);
  }

  _toggleStartAudio() {
    this._startAudioEnabled = !this._startAudioEnabled;
    if (this._startAudioEnabled) {
      soundManager.initAudio();
      soundManager.playSynthBeep(600, 0.15, 'triangle');
      this._startMenuLogs = [...this._startMenuLogs, "[AUDIO] Sonido habilitado."].slice(-20);
    } else {
      this._startMenuLogs = [...this._startMenuLogs, "[AUDIO] Sonido silenciado."].slice(-20);
    }
    this.requestUpdate();
  }

  _regenerateStartGrid() {
    if (this._startAudioEnabled) soundManager.playSynthBeep(800, 0.05, 'sine');
    this._generateStartGrid();
    this._startMenuLogs = [...this._startMenuLogs, "[MAPA] Red de calles regenerada proceduralmente."].slice(-20);
    this._showStartNotificationMessage("Red de calles regenerada.");
  }

  _toggleStartVisualFlow() {
    this._startIsFlowRunning = !this._startIsFlowRunning;
    if (this._startAudioEnabled) soundManager.playSynthBeep(700, 0.05, 'sine');
    this.requestUpdate();
  }

  _onStartTouchStart(e) {
    if (e.touches.length === 1) {
      this._startIsDragging = true;
      this._startStartX = e.touches[0].clientX - this._startOffsetX;
      this._startStartY = e.touches[0].clientY - this._startOffsetY;
      if (this._startAudioEnabled) soundManager.initAudio();
    }
  }

  _onStartTouchMove(e) {
    if (this._startIsDragging && e.touches.length === 1) {
      this._startOffsetX = e.touches[0].clientX - this._startStartX;
      this._startOffsetY = e.touches[0].clientY - this._startStartY;
      const realX = Math.round((e.touches[0].clientX - this._startOffsetX) / this._startCellSize);
      const realY = Math.round((e.touches[0].clientY - this._startOffsetY) / this._startCellSize);
      const coordsEl = this.shadowRoot.getElementById('start-mouse-coords');
      if (coordsEl) coordsEl.innerText = `[X: ${realX}, Y: ${realY}]`;
    }
  }

  _onStartTouchEnd() {
    this._startIsDragging = false;
  }

  _onStartTrafficDensityChange(e) {
    this._startTrafficDensity = e.target.value;
    this._spawnStartTrafficParticles();
  }

  _renderStartScreen() {
    return html`
      <div class="start-screen">
        <canvas 
          id="startMapCanvas" 
          class="start-canvas" 
          @mousedown=${this._onStartCanvasMouseDown}
          @mousemove=${this._onStartCanvasMouseMove}
          @mouseup=${this._onStartCanvasMouseUp}
          @mouseleave=${this._onStartCanvasMouseUp}
          @touchstart=${this._onStartTouchStart}
          @touchmove=${this._onStartTouchMove}
          @touchend=${this._onStartTouchEnd}
        ></canvas>

        <header class="header-tech">
            <div class="header-panel-left">
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="status-dot"></span>
                    <span class="font-mono-tech" style="font-weight:bold; letter-spacing:-0.5px;">SISTEMA: ONLINE</span>
                </div>
                <div class="divider-tech"></div>
                <div><span class="font-mono-tech" style="color:#444655;">SECTOR: DELTA_9</span></div>
                <div class="divider-tech"></div>
                <div><span class="font-mono-tech" style="color:#444655;" id="start-nodes-count">NODOS RCI: 1,024</span></div>
            </div>
            <div class="header-panel-right font-mono-tech">
                <div><span style="color:#444655;">GRID_SCALE:</span> <span style="color:#2346d5; font-weight:bold;">64PX</span></div>
                <div class="divider-tech"></div>
                <div><span style="color:#444655;">COORD_ACTUAL:</span> <span style="color:#181c1e; font-weight:bold;" id="start-mouse-coords">[X: 00.00, Y: 00.00]</span></div>
            </div>
        </header>

        <main class="main-start">
            <div class="logo-container">
                <div class="logo-bounce-icon">
                    <svg style="width:24px; height:24px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </div>
                <svg class="logo-svg-main" viewBox="0 0 450 80" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <mask id="textMask">
                            <text x="50%" y="65" font-family="'Inter', sans-serif" font-weight="800" font-size="52" text-anchor="middle" fill="white" letter-spacing="-0.03em">
                                URBAN FLOW
                            </text>
                        </mask>
                        <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stop-color="#2346d5" />
                            <stop offset="25%" stop-color="#4361ee" />
                            <stop offset="50%" stop-color="#2a9d8f" />
                            <stop offset="75%" stop-color="#f4a261" />
                            <stop offset="100%" stop-color="#2346d5" />
                        </linearGradient>
                    </defs>
                    <text x="50%" y="65" font-family="'Inter', sans-serif" font-weight="800" font-size="52" text-anchor="middle" fill="none" stroke="#CED4DA" stroke-width="1.5" stroke-dasharray="4, 2" letter-spacing="-0.03em" opacity="0.8">
                        URBAN FLOW
                    </text>
                    <g mask="url(#textMask)">
                        <rect class="flow-gradient-active" x="-450" y="0" width="900" height="80" fill="url(#flowGradient)" />
                    </g>
                </svg>
                <span class="logo-sub">Simulación y Planificación Urbana Incremental</span>
            </div>

            <div class="menu-panel">
                <button @click=${this._startGameNew} class="btn-primary-flat">
                    <span style="display:flex; align-items:center; gap:8px;">
                        <svg style="width:20px; height:20px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        FUNDAR NUEVA CIUDAD
                    </span>
                    <span class="font-mono-tech" style="font-size:11px; opacity:0.75;">NUEVO EXPEDIENTE</span>
                </button>

                <button @click=${this._openLoadSlotsModal} class="btn-secondary-flat">
                    <span style="display:flex; align-items:center; gap:8px; color:#181c1e;">
                        <svg style="width:20px; height:20px; color:#444655;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                        </svg>
                        CARGAR PLANO PREVIO
                    </span>
                    <span class="font-mono-tech" style="font-size:11px; color:#747686;">RESTORE SAVES</span>
                </button>

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                    <button @click=${() => this._showStartSettingsModal = true} class="btn-secondary-flat" style="justify-content:center; padding:12px;">
                        <svg style="width:16px; height:16px; color:#444655;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke="currentColor" stroke-width="2" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                        </svg>
                        AJUSTES
                    </button>
                    <button @click=${() => this._showCollectionPanel = true} class="btn-secondary-flat" style="justify-content:center; padding:12px;">
                        <svg style="width:16px; height:16px; color:#444655;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        COLECCIÓN
                    </button>
                </div>
            </div>

            <div class="alert-tech-box ${this._startNotification.visible ? 'opacity-100' : 'opacity-0'}" style="border-color: ${this._startNotification.state === 'success' ? '#2a9d8f' : (this._startNotification.state === 'error' ? '#ba1a1a' : '#ced4da')}">
                <span class="alert-tech-icon" style="background-color: ${this._startNotification.state === 'success' ? '#2a9d8f' : (this._startNotification.state === 'error' ? '#ba1a1a' : '#4361ee')}"></span>
                <span>${this._startNotification.text}</span>
            </div>
        </main>

        <footer class="footer-tech">
            <div class="terminal-console">
                <div class="terminal-header">
                    <span>CORE LOGS: TELEMETRY</span>
                    <span style="width:8px; height:8px; border-radius:50%; background:#4ef037; display:inline-block; animation: statusPulse 2s infinite;"></span>
                </div>
                <div class="terminal-logs" id="terminal-logs-container">
                    ${this._startMenuLogs.map(log => html`<div>${log}</div>`)}
                </div>
                <div class="terminal-cursor" style="margin-top:6px; color:#747686;">CONEXIÓN DIRECTA ESTABLECIDA</div>
            </div>

            <div class="footer-controls">
                <div class="controls-pill">
                    <button @click=${this._toggleStartAudio} class="controls-btn" title="Audio">
                        ${this._startAudioEnabled ? html`
                            <svg style="width:16px; height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                        ` : html`
                            <svg style="width:16px; height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zm12.364-5.636l5.656 5.656m0-5.656l-5.656 5.656" /></svg>
                        `}
                    </button>
                    <button @click=${this._regenerateStartGrid} class="controls-btn" title="Regenerar Mapa">
                        <svg style="width:16px; height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 15h-1.56" /></svg>
                    </button>
                    <button @click=${this._toggleStartVisualFlow} class="controls-btn ${this._startIsFlowRunning ? 'active' : ''}" title="Pausar/Reanudar">
                        <svg style="width:16px; height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </button>
                </div>
                <div class="build-version">BUILD v2026.5 // DESARROLLO EN LÍNEA</div>
            </div>
        </footer>

        <!-- Modal Fundar Nueva Ciudad eliminado: el nombre se asigna al colocar el Ayuntamiento -->

        <!-- Modal Cargar Slots -->
        ${this._showLoadSlotsModal ? html`
          <div class="slots-modal-backdrop" @click=${() => this._showLoadSlotsModal = false}>
            <div class="slots-modal" @click=${(e) => e.stopPropagation()}>
              <h3 style="font-weight:bold; font-size:16px; color:#181c1e; margin:0 0 8px 0; display:flex; align-items:center; gap:8px;">
                <svg style="width:20px; height:20px; color:#4361ee;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                Planos Previos
              </h3>
              
              <div class="slots-container">
                ${this._activeCitySlots.length === 0 ? html`
                  <div class="slot-empty">No hay partidas guardadas. Funda una ciudad para empezar.</div>
                ` : this._activeCitySlots.map(slot => html`
                  <div class="slot-card">
                    <div class="slot-info">
                      <div class="slot-name">${slot.name}</div>
                      <div class="slot-stats">Pop: ${slot.citizens} | Reservas: $${slot.money}</div>
                      <div class="slot-date">Último acceso: ${new Date(slot.lastSaveTime).toLocaleString()}</div>
                    </div>
                    <div class="slot-actions">
                      <button class="btn-slot-delete" @click=${() => this._deleteSelectedSlot(slot.id)} title="Eliminar Partida">
                        <svg style="width:14px; height:14px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                      <button class="btn-slot-load" @click=${() => this._loadSelectedSlot(slot.id)}>Cargar</button>
                    </div>
                  </div>
                `)}
              </div>
              
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
                <input type="file" id="startFileLoader" style="display:none;" accept=".json" @change=${this._handleStartSaveFile}>
                <button class="btn-import-json" @click=${this._triggerFileLoad}>
                  + Importar .JSON
                </button>
                <button class="btn-secondary-flat" style="padding:10px 20px;" @click=${() => this._showLoadSlotsModal = false}>Volver</button>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Modal Ajustes (Start) -->
        ${this._showStartSettingsModal ? html`
          <div class="slots-modal-backdrop" @click=${() => this._showStartSettingsModal = false}>
            <div class="slots-modal" @click=${(e) => e.stopPropagation()}>
              <h3 style="font-weight:bold; font-size:16px; color:#181c1e; margin:0 0 16px 0; display:flex; align-items:center; gap:8px;">
                <svg style="width:20px; height:20px; color:#4361ee;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" /></svg>
                Parámetros de Simulación
              </h3>
              
              <div style="display:flex; flex-direction:column; gap:16px; margin-bottom:24px;">
                <div>
                  <label style="display:block; font-size:12px; font-weight:600; color:#444655; margin-bottom:4px;">DENSIDAD DE TRÁFICO</label>
                  <select @change=${this._onStartTrafficDensityChange} style="width:100%; font-size:13px; padding:10px; border-radius:6px; background:#f1f4f7; border:1px solid #ced4da; outline:none;">
                    <option value="low" ?selected=${this._startTrafficDensity === 'low'}>Sutil (Flujo Minimalista)</option>
                    <option value="medium" ?selected=${this._startTrafficDensity === 'medium'}>Estándar (Flujo Equilibrado)</option>
                    <option value="high" ?selected=${this._startTrafficDensity === 'high'}>Intenso (Optimización de Rutas)</option>
                  </select>
                </div>
                
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <label style="display:flex; align-items:center; gap:10px; font-size:13px; cursor:pointer;">
                    <input type="checkbox" ?checked=${this._startShowZonedRegions} @change=${(e) => this._startShowZonedRegions = e.target.checked} style="accent-color:#4361ee;" />
                    Mostrar Regiones de Zonificación
                  </label>
                  <label style="display:flex; align-items:center; gap:10px; font-size:13px; cursor:pointer;">
                    <input type="checkbox" ?checked=${this._startShowGridLines} @change=${(e) => this._startShowGridLines = e.target.checked} style="accent-color:#4361ee;" />
                    Mostrar Cuadrícula Técnica
                  </label>
                </div>
              </div>
              
              <button class="btn-primary-flat" style="width:100%; justify-content:center;" @click=${() => this._showStartSettingsModal = false}>
                CONFIRMAR Y APLICAR
              </button>
            </div>
          </div>
        ` : ''}

        <collection-panel
          .visible=${this._showCollectionPanel}
          @close=${() => this._showCollectionPanel = false}
        ></collection-panel>
      </div>
    `;
  }

  render() {
    if (this._activeScreen === 'start') {
      return this._renderStartScreen();
    }
    const gs = this._gameState;
    const resources = gs.resources || { money: 50, population: 0, commerce: 0, industry: 0, happiness: 0 };
    const demand = gs.demand || { residential: 0, commerce: 0, industry: 0 };
    const rates = gs.rates || { moneyPerSec: 0, popPerSec: 0, immigrationPerSec: 0 };
    const hand = gs.hand || [];
    const shop = gs.shop || { card: null, price: 0, tier: 'common' };
    const upgrades = gs.upgrades || {};
    const prestige = gs.prestige || { count: 0, multiplier: 1 };
    const stats = gs.stats || {};
    const unlocks = gs.unlocks || {};
    const camera = gs.camera || { x: 0, y: 0, zoom: 1 };
    const grid = gs.grid;

    const totalJobs = grid?.getTotalJobs() || { commerce: 0, industry: 0, total: 0 };
    const totalCapacity = grid?.getTotalResidentialCapacity() || 0;

    return html`
      <div class="app">
        <resource-bar
          .resources=${resources}
          .rates=${rates}
          .citizens=${gs.citizens || 0}
          .employed=${gs.employed || 0}
          .unemployed=${gs.unemployed || 0}
          .pollution=${gs.pollution || 0}
          .demand=${demand}
          .totalCapacity=${totalCapacity}
          .totalJobs=${totalJobs}
          .prestigeMultiplier=${prestige.multiplier}
          .timeScale=${gs.timeScale || 1}
          .calendar=${gs.calendar || { day: 1, month: 1, year: 1 }}
          .maintenance=${gs.getSpecialBuildingsMaintenance ? gs.getSpecialBuildingsMaintenance() : 0}
          @open-settings=${this._onOpenSettings}
          @open-synergy-guide=${() => { this._showSynergyGuide = true; this.requestUpdate(); }}
          @timescale-changed=${(e) => gameState.setTimeScale(e.detail.timeScale)}
        ></resource-bar>

        <event-banner .events=${this._activeEvents}></event-banner>

        <div class="main-area">
          <div class="grid-container">
            <grid-view
              .grid=${grid}
              .camera=${camera}
              .gameState=${gs}
              @card-placed=${this._onCardPlaced}
              @card-rotate=${this._onCardRotate}
              @cell-selected=${this._onCellSelected}
            ></grid-view>
          </div>

          <side-panel-tabs
            class="side-panel"
            .shop=${shop}
            .money=${resources.money}
            .unlocks=${unlocks}
            .handSize=${hand.length}
            .challenge=${this._challengeProgress}
            .streakCount=${this._challengeProgress?.streakCount || 0}
            .longestStreak=${this._challengeProgress?.longestStreak || 0}
            .upgrades=${upgrades}
            .prestigeCount=${prestige.count}
            .stats=${stats}
            .prestige=${prestige}
            .achievementsCount=${gs.achievements?.unlocked?.length || 0}
            .metaProgression=${gs.metaProgression}
            .gameState=${gs}
            .statistics=${gs.statistics}
            .eventScheduler=${gs.eventScheduler}
            .collectionSystem=${gs.collectionSystem}
            .demand=${demand}
            .specialBuildings=${{
              placed: gameState.getSpecialBuildingsPlaced(),
              purchased: gameState.getSpecialBuildingsPurchased()
            }}
            .onCardBought=${(e) => this._onCardBought(e)}
            .onUpgradeBought=${(e) => this._onUpgradeBought(e)}
            .onPrestigeActivated=${() => this._onPrestigeActivated()}
            .onExportSave=${() => this._onExportSave()}
            .onImportSave=${(file) => this._onImportSave({ detail: { file } })}
            .onGameReset=${() => this._onGameReset()}
            .onOpenAchievements=${() => this._onOpenAchievements()}
            .onSpecialBuildingPurchased=${(id) => this._onSpecialBuildingPurchased({ detail: { buildingId: id } })}
            .onSpecialBuildingRepair=${(id) => this._onSpecialBuildingRepair({ detail: { buildingId: id } })}
          ></side-panel-tabs>
        </div>

        <div class="hand-area">
          ${hand.length === 0 && this._specialBuildingsHand.length === 0 ? html`
            <div class="hand-empty">Compra cartas en la tienda</div>
          ` : ''}
          ${hand.map(card => html`
            <div class="hand-card">
              <terrain-card
                .card=${card}
                @card-rotate=${this._onCardRotate}
                @card-drag-start=${this._onCardDragStart}
                @card-drag-end=${this._onCardDragEnd}
              ></terrain-card>
            </div>
          `)}
          ${this._specialBuildingsHand.map(building => html`
            <div class="hand-card">
              <special-building-card
                .building=${building}
                @special-building-rotate=${(e) => {
                  building.rotation = (building.rotation + 90) % 360;
                  this.requestUpdate();
                }}
                @special-building-drag-start=${(e) => {
                  const gridView = this.shadowRoot.querySelector('grid-view');
                  if (gridView) {
                    gridView.handleSpecialBuildingDragStart(building);
                  }
                }}
                @special-building-drag-end=${(e) => {
                  const gridView = this.shadowRoot.querySelector('grid-view');
                  if (gridView) {
                    gridView.handleSpecialBuildingDragEnd();
                  }
                }}
              ></special-building-card>
            </div>
          `)}
        </div>

        ${this._showCityNamePrompt ? html`
          <div class="prestige-overlay">
            <div class="prestige-modal">
              <div class="prestige-title">🏛️ ¡Ayuntamiento Construido!</div>
              <div class="prestige-description">
                ¿Cómo quieres llamar a tu ciudad?
              </div>
              <input type="text" id="city-name-input" placeholder="Nombre de tu ciudad" style="width: 100%; padding: 12px; border: 1px solid #E9ECEF; border-radius: 8px; margin-bottom: 16px; font-size: 16px;" />
              <button class="prestige-button" @click=${() => {
                const input = this.shadowRoot.querySelector('#city-name-input');
                const name = input?.value?.trim() || 'Mi Ciudad';
                this._onCityNameSet(name);
              }}>Confirmar</button>
            </div>
          </div>
        ` : ''}

        <toast-notifications></toast-notifications>
        <achievement-notification></achievement-notification>
        <achievements-panel
          .visible=${this._showAchievementsPanel}
          .stats=${gs.statistics}
          .metaProgression=${gs.metaProgression}
          @close=${this._onCloseAchievementsPanel}
        ></achievements-panel>
        <collection-panel
          .visible=${this._showCollectionPanel}
          @close=${this._onCloseCollectionPanel}
        ></collection-panel>
        <set-bonus-display></set-bonus-display>
        <compact-stats
          .stats=${{ streakCount: this._challengeProgress?.streakCount || 0 }}
          .activeEvents=${this._activeEvents.length}
          .collectionBonuses=${parseFloat(this._getCollectionBonusPercent())}
        ></compact-stats>

        <music-controls></music-controls>
        <tutorial-overlay></tutorial-overlay>
        <settings-modal></settings-modal>
        <milestone-celebration></milestone-celebration>
        <quick-tips></quick-tips>
        <cell-info-popup
          .cell=${this._selectedCell}
          ?visible=${this._selectedCell !== null}
          @close=${this._onCloseCellPopup}
          @repair-cell=${this._onRepairCell}
        ></cell-info-popup>

        <scratch-card-overlay
          .card=${this._scratchCard}
          .upgrades=${this._gameState?.upgrades || {}}
          @scratch-complete=${this._onScratchComplete}
        ></scratch-card-overlay>

        <synergy-guide-modal
          .visible=${this._showSynergyGuide}
          @close=${() => { this._showSynergyGuide = false; this.requestUpdate(); }}
        ></synergy-guide-modal>
      </div>
    `;
  }
}

customElements.define('app-view', AppView);