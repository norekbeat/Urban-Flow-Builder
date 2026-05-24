export const SPECIAL_EVENTS = {
  double_income: {
    name: "Día de Doble Ingreso",
    description: "Todos los ingresos x2",
    icon: "event_income",
    duration: 4 * 60 * 60 * 1000,
    effect: { incomeMultiplier: 2.0 },
    color: '#FFD700'
  },
  happy_hour: {
    name: "Hora Feliz",
    description: "Felicidad x2 por 2 horas",
    icon: "event_happy",
    duration: 2 * 60 * 60 * 1000,
    effect: { happinessMultiplier: 2.0 },
    color: '#FF69B4'
  },
  construction_sale: {
    name: "Mega Oferta",
    description: "50% descuento en cartas",
    icon: "event_sale",
    duration: 3 * 60 * 60 * 1000,
    effect: { cardDiscount: 0.5 },
    color: '#FF4500'
  },
  gold_rush: {
    name: "Fiebre del Oro",
    description: "+30% probabilidad de oro",
    icon: "event_gold",
    duration: 2 * 60 * 60 * 1000,
    effect: { goldChanceBoost: 0.30 },
    color: '#FFD700'
  },
  no_decay: {
    name: "Paz Social",
    description: "Sin decadencia por 4 horas",
    icon: "event_peace",
    duration: 4 * 60 * 60 * 1000,
    effect: { decayImmunity: true },
    color: '#4CAF50'
  },
  triple_pop: {
    name: "Inmigración Masiva",
    description: "Crecimiento x3 por 3 horas",
    icon: "event_population",
    duration: 3 * 60 * 60 * 1000,
    effect: { populationMultiplier: 3.0 },
    color: '#2196F3'
  },
  premium_packs: {
    name: "Paquetes Premium",
    description: "Tier épico y legendario +20% probabilidad",
    icon: "event_premium",
    duration: 6 * 60 * 60 * 1000,
    effect: { rareTierBoost: 0.20 },
    color: '#9C27B0'
  }
};

export class EventScheduler {
  constructor() {
    this.activeEvents = [];
    this.eventHistory = [];
    this.nextEventTime = 0;
    this.eventSchedule = this._createEventSchedule();
  }
  
  _createEventSchedule() {
    return [
      { type: 'double_income', dayOfWeek: [1, 3, 5], hour: 18, duration: 4 },
      { type: 'happy_hour', dayOfWeek: [0, 6], hour: 14, duration: 2 },
      { type: 'gold_rush', dayOfWeek: [2, 4], hour: 20, duration: 2 },
      { type: 'no_decay', dayOfWeek: [6], hour: 10, duration: 4 },
      { type: 'triple_pop', dayOfWeek: [1], hour: 12, duration: 3 },
      { type: 'construction_sale', dayOfWeek: [3], hour: 16, duration: 3 },
      { type: 'premium_packs', dayOfWeek: [5], hour: 19, duration: 6 },
    ];
  }
  
  checkForNewEvents() {
    const nowDate = new Date();
    const dayOfWeek = nowDate.getDay();
    const hour = nowDate.getHours();
    
    for (const schedule of this.eventSchedule) {
      if (schedule.dayOfWeek.includes(dayOfWeek) && hour === schedule.hour) {
        const alreadyActive = this.activeEvents.some(e => e.type === schedule.type);
        if (!alreadyActive) {
          this._activateEvent(schedule.type, schedule.duration);
        }
      }
    }
  }
  
  _activateEvent(type, durationHours) {
    const eventTemplate = SPECIAL_EVENTS[type];
    if (!eventTemplate) return;
    
    const event = {
      id: 'event_' + Date.now(),
      type,
      name: eventTemplate.name,
      description: eventTemplate.description,
      icon: eventTemplate.icon,
      effect: eventTemplate.effect,
      color: eventTemplate.color,
      startTime: Date.now(),
      endTime: Date.now() + (durationHours * 60 * 60 * 1000),
      remainingTime: durationHours * 60 * 60 * 1000
    };
    
    this.activeEvents.push(event);
    
    window.dispatchEvent(new CustomEvent('event-started', {
      detail: { event }
    }));
  }
  
  update() {
    const now = Date.now();
    
    this.activeEvents = this.activeEvents.filter(event => {
      event.remainingTime = event.endTime - now;
      
      if (event.remainingTime <= 0) {
        window.dispatchEvent(new CustomEvent('event-ended', {
          detail: { event }
        }));
        this.eventHistory.push({ ...event, endTime: now });
        return false;
      }
      return true;
    });
  }
  
  getActiveEvents() {
    return this.activeEvents.map(e => ({
      ...e,
      remainingTime: e.endTime - Date.now()
    }));
  }
  
  isEventActive(type) {
    return this.activeEvents.some(e => e.type === type);
  }
  
  getActiveEffect(effectType) {
    for (const event of this.activeEvents) {
      if (event.effect[effectType] !== undefined) {
        return event.effect[effectType];
      }
    }
    return null;
  }
  
  serialize() {
    return {
      activeEvents: this.activeEvents,
      eventHistory: this.eventHistory
    };
  }
  
  deserialize(data) {
    this.activeEvents = data.activeEvents || [];
    this.eventHistory = data.eventHistory || [];
  }
}