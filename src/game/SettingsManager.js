export class SettingsManager {
  constructor() {
    this.settings = {
      musicEnabled: true,
      musicVolume: 0.5,
      soundVolume: 0.7,
      showQuickTips: true,
      tutorialCompleted: false,
      tutorialStep: 0,
      highContrastMode: false,
      animationsEnabled: true
    };
    
    this._loadSettings();
  }
  
  _loadSettings() {
    try {
      const saved = localStorage.getItem('citybuilder_settings');
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
      }
    } catch (e) {}
  }
  
  _saveSettings() {
    localStorage.setItem('citybuilder_settings', JSON.stringify(this.settings));
  }
  
  updateSetting(key, value) {
    this.settings[key] = value;
    this._saveSettings();
  }
  
  getSetting(key) {
    return this.settings[key];
  }
  
  resetTutorial() {
    this.settings.tutorialCompleted = false;
    this.settings.tutorialStep = 0;
    this._saveSettings();
  }
  
  completeTutorial() {
    this.settings.tutorialCompleted = true;
    this.settings.tutorialStep = 0;
    this._saveSettings();
  }
}

export const settingsManager = new SettingsManager();