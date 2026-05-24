import './components/app-view.js';
import { soundManager } from './game/SoundManager.js';
import { settingsManager } from './game/SettingsManager.js';

soundManager.init();

if (settingsManager.getSetting('musicEnabled')) {
  document.addEventListener('click', () => {
    soundManager._initAudioContext();
    soundManager.startMusic('calm');
  }, { once: true });
}