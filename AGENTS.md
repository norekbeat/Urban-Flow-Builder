# CityBuilder Incremental - Agent Guide

## Quick Start

```bash
npm run dev       # Dev server at localhost:3000, auto-opens browser
npm run build     # Production build → dist/
npm run preview   # Preview production build
npm run test:run  # Run all vitest tests
```

## Tech Stack

- **Framework**: Lit 3.x (web components, no build-step framework)
- **Build**: Vite 5.x (ESM, `type: "module"` in package.json)
- **Rendering**: Canvas 2D API (game grid + city rendering)
- **Language**: JavaScript ES2022 (no TypeScript)
- **Testing**: Vitest 1.x (tests in `tests/` directory)
- **Persistence**: localStorage (multi-slot save system)
- **Font**: Inter (loaded from Google Fonts in index.html)

## Architecture

### Entry Point
- `index.html` → loads `src/main.js` → imports `app-view.js` (root component)
- `<app-view>` element is the sole custom element in the HTML body

### Core Pattern
- **GameState** (`src/game/GameState.js`) is the single source of truth
- All game logic modules are pure functions or stateless managers
- Components receive state via properties and emit custom events upward
- GameState uses pub/sub (`subscribe`/`notify`) for reactivity

### Directory Ownership
```
src/
├── main.js                    # Entry: imports app-view, inits sound
├── game/                      # Pure logic + managers (NO DOM)
│   ├── GameState.js           # Central state, game loops, save/load
│   ├── Economy.js             # calculateIncome, calculateDemand, calculateImmigration
│   ├── Grid.js                # Infinite grid, cell placement, special buildings layer
│   ├── Terrain.js             # ZONE_TYPES, TIER_DEFINITIONS constants
│   ├── Shop.js                # generateCard, calculatePrice
│   ├── Penalties.js           # applyDecay, checkDisaster, applyCorruption
│   ├── Upgrades.js            # UPGRADES definitions, cost calculation
│   ├── Statistics.js          # Extended stats tracking + financialHistory
│   ├── Achievements.js        # 52 achievements in 10 categories
│   ├── MetaProgression.js     # Account XP levels 1-100
│   ├── VisualEvolution.js     # 6 evolution levels per zone type
│   ├── ParticleEffects.js     # Particle system for cell animations
│   ├── CardVariants.js        # Normal/Silver/Gold variant system
│   ├── CollectionSystem.js    # 12 collection sets with bonuses
│   ├── DailyChallenges.js     # Daily challenge generation + tracking
│   ├── EventScheduler.js      # 7 scheduled events
│   ├── SoundManager.js        # Web Audio API sounds + ambient music
│   ├── SettingsManager.js     # User settings persistence
│   ├── CityRenderer.js        # Procedural city cell rendering (street-map style)
│   ├── SpecialBuildings.js    # 12 unique buildings manager
│   ├── SpecialBuildingsRenderer.js  # Procedural building rendering
│   ├── SpecialBuildingsSVGs.js      # Premium SVG definitions for buildings
│   ├── TrafficSimulation.js   # Commuter + emergency vehicle simulation
│   └── VisualEffects.js       # Global visual effects
├── components/                # Lit web components (kebab-case names)
│   ├── app-view.js            # Root component, orchestrates everything
│   ├── grid-view.js           # Canvas rendering, camera, drag/drop
│   ├── terrain-card.js        # Card preview, rotation, drag
│   ├── resource-bar.js        # Top resource bar with demand bars
│   ├── shop-panel.js          # Card shop (1 card visible)
│   ├── upgrade-panel.js       # Upgrades panel
│   ├── stats-panel.js         # Stats + prestige + save management
│   ├── achievements-panel.js  # Achievements browser
│   ├── collection-panel.js    # Collection sets browser
│   ├── daily-challenge-panel.js
│   ├── settings-modal.js
│   ├── tutorial-overlay.js
│   ├── toast-notifications.js
│   ├── achievement-notification.js
│   ├── milestone-celebration.js
│   ├── event-banner.js
│   ├── quick-tips.js
│   ├── music-controls.js
│   ├── compact-stats.js
│   ├── set-bonus-display.js
│   ├── cell-info-popup.js
│   ├── special-buildings-panel.js
│   ├── special-building-card.js
│   ├── scratch-card-overlay.js  # Scratch-to-reveal card purchase
│   ├── economic-dashboard.js    # Financial ledger + analytics charts
│   └── side-panel-tabs.js       # 4-tab side panel (Inicio/Mejoras/Stats/Edificios)
├── assets/
│   └── GameIcons.js           # SVG icon library (getIcon function)
└── styles/
    └── main.css               # Global styles + CSS variables
```

## Key Game Mechanics

### Resources
- **Money** - Taxes, used for cards/upgrades
- **Citizens** - From immigration (happiness + employment dependent)
- **Commerce/Industry** - Zone counts, provide jobs
- **Happiness** - From parks + special buildings
- **Pollution** - From industry, reduces immigration

### Tax Cycle (every 10s)
```
income = Σ(zone.tax × adjacency × bonus × corruption × occupancy × demand × variant × evolution × neighborhood)
netIncome = income × taxMult × prestigeMult × eventMult × buildingIncomeBoost - buildingMaintenance
```

### Immigration (every 30s)
Based on: happiness, employment rate, pollution, residential capacity

### Demand System (4 types)
- **Housing** - Based on residential capacity vs citizens
- **Retail** - Based on commerce jobs vs citizens
- **Jobs** - Based on available work positions
- **Recreation** - Based on park coverage

### Card System
- 5 tiers: Common ($25), Uncommon ($75), Rare ($200), Epic ($500), Legendary ($1250)
- 3 variants: Normal (70%), Silver (25%, +10%), Gold (5%, +25%)
- Inflation: price × (1 + cardsPlaced × 0.03)
- Scratch-to-reveal purchase flow (buyCardPending → confirmPendingCard)
- Town Hall must be placed before buying cards

### Grid
- Infinite, cell-based (64px base)
- Cards occupy 2×2 cells (stored as 4 individual 1x1 cells)
- Special buildings layer (independent from card cells)
- Camera: pan (right-click drag), zoom (scroll)

### Special Buildings
- 12 unique buildings with irregular shapes (1x1 to 4x3)
- Effects: happiness, maintenance, prestige, incomeBoost, employment, pollutionReduction
- Town Hall is FREE and required before card purchases
- Buildings can be disabled (no money for maintenance) and repaired (50% cost)

### Traffic Simulation
- Commuters: residential ↔ work cells (spawn rate based on population, max 35)
- Emergency vehicles: police/fire/ambulance from special buildings
- Manhattan routing (random H→V or V→H)
- Rendered as animated dots on canvas with glow effects

### Save System
- Multi-slot: each city has unique ID, saved independently
- localStorage keys: `citybuilder_slots`, `citybuilder_active_slot`, `citybuilder_save_slot_<id>`
- Auto-save every 30s (only active city)
- Offline gains: up to 8 hours at 50% rate
- Migration: legacy unified save → default slot "Ciudad Originaria"
- Export/Import as JSON

## Conventions

- **Web components**: kebab-case names (`app-view`, `grid-view`)
- **Custom events**: kebab-case (`card-placed`, `upgrade-bought`)
- **Component styles**: scoped in Lit `static styles`, no external CSS per component
- **Game logic**: pure functions where possible, no DOM references
- **Canvas**: only renders visible cells for performance
- **Money**: rounded to 2 decimals, costs rounded down
- **hasChanged**: use `hasChanged: () => true` for mutable object properties in Lit components
- **No emojis** in code or documentation unless user explicitly requests

## Testing

```bash
npm run test:run          # Run all tests
npx vitest run tests/Grid.test.js  # Run single test file
```

- Tests are in `tests/` directory (not co-located)
- Import from `../../src/game/` relative paths
- Use `beforeEach` to create fresh Grid instances
- Test pure functions from Economy, Shop, Penalties, etc.
- No test setup for components (DOM testing not configured)

## Documentation

- `doc/PLAN.md` - Development plan with 17 phases (all completed except responsive)
- `doc/PRD.md` - Product requirements with 25 feature sections
- `doc/SPEC.md` - Technical spec with data models, algorithms, and systems
- `DESIGN.md` - Design system: colors, typography, layout, elevation, components
- Keep documentation in sync when adding new features

## Gotchas

- **GameState singleton**: exported as `gameState` from GameState.js, imported everywhere
- **SoundManager**: requires user interaction (click) to init AudioContext (browser policy)
- **CityRenderer**: uses deterministic RNG seeded by grid coordinates - same cell always renders identically
- **VisualEvolution**: cell age tracked in seconds, evolution levels affect both color and size
- **SpecialBuildingsSVGs**: contains inline SVG strings, not external files
- **TrafficSimulation**: update() called per frame, render() needs animationFrame for sirens
- **EconomicDashboard**: uses canvas charts drawn in shadow DOM (devicePixelRatio aware)
- **SidePanelTabs**: 4 tabs replace old flat panel layout, all sub-panels passed as children

## Development Phases Status

1. ✅ Phase 1: Prototype (grid, cards, placement)
2. ✅ Phase 2: Economy (resources, taxes, shop)
3. ✅ Phase 3: Penalties & Upgrades
4. ✅ Phase 4: Save system & polish
5. ✅ Phase 5: Prestige system
6. ✅ Phase 6: Advanced systems (achievements, meta progression, collection, events)
7. ✅ Phase 7: Advanced UI (panels, notifications, banners)
8. ✅ Phase 8: CityRenderer procedural rendering
9. ✅ Phase 9: Scratch card mechanic
10. ✅ Phase 10: Spatial puzzle & RCI dependencies
11. ⏳ Phase 11: Responsive (touch support, pinch zoom) - **PENDING**
12. ✅ Phase 12: Special buildings
13. ✅ Phase 13: SVGs premium for buildings
14. ✅ Phase 14: Traffic simulation
15. ✅ Phase 15: Economic dashboard + tabbed panel
16. ✅ Phase 16: Icon system + multi-city saves
