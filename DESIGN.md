---
name: Urban Flow
colors:
  surface: '#f7fafd'
  surface-dim: '#d7dadd'
  surface-bright: '#f7fafd'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f7'
  surface-container: '#ebeef1'
  surface-container-high: '#e5e8eb'
  surface-container-highest: '#e0e3e6'
  on-surface: '#181c1e'
  on-surface-variant: '#444655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eef1f4'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2e4edc'
  primary: '#2346d5'
  on-primary: '#ffffff'
  primary-container: '#4361ee'
  on-primary-container: '#f4f2ff'
  inverse-primary: '#bac3ff'
  secondary: '#006a60'
  on-secondary: '#ffffff'
  secondary-container: '#8cf5e4'
  on-secondary-container: '#007166'
  tertiary: '#85470c'
  on-tertiary: '#ffffff'
  tertiary-container: '#a25f24'
  on-tertiary-container: '#fff2ea'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dee1ff'
  primary-fixed-dim: '#bac3ff'
  on-primary-fixed: '#001159'
  on-primary-fixed-variant: '#0031c4'
  secondary-fixed: '#8cf5e4'
  secondary-fixed-dim: '#6fd8c8'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005048'
  tertiary-fixed: '#ffdcc4'
  tertiary-fixed-dim: '#ffb780'
  on-tertiary-fixed: '#2f1400'
  on-tertiary-fixed-variant: '#6f3800'
  background: '#f7fafd'
  on-background: '#181c1e'
  surface-variant: '#e0e3e6'
  residential: '#F4A261'
  park: '#2A9D8F'
  commercial: '#264653'
  industrial: '#6C757D'
  background-main: '#E9ECEF'
  grid-line: '#CED4DA'
  ui-white: '#FFFFFF'
  ui-black: '#212529'
  money-gold: '#FFD700'
  happiness-yellow: '#FFC300'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  numeric-display:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  cell-size: 64px
  card-size: 128px
  gutter: 1rem
  margin-page: 1.5rem
  stack-sm: 0.25rem
  stack-md: 0.5rem
  stack-lg: 1rem
---

## Brand & Style

The brand personality is **methodical, rewarding, and vibrant**. It balances the calculated nature of a city-builder with the satisfying, high-frequency feedback loops of an incremental game. The goal is to make the player feel like a visionary urban planner, where every card placement feels purposeful and every resource uptick feels earned.

The design style is **Modern Flat**. It avoids the clutter often found in simulation games by using generous whitespace, crisp edges, and a clear color-coded hierarchy. By stripping away skeuomorphic textures, the focus remains on the "flow" of the city—the relationships between residential, commercial, and industrial zones. Subtle depth is introduced through tonal layering and soft shadows to ensure the UI feels tactile without being heavy.

## Colors

The palette is functional and semantic, using color to communicate game state instantly.

- **Primary Action (Vibrant Blue):** Reserved for the main UI interactions, buttons, and call-to-actions.
- **Zone Semantics:** The core game loop relies on the distinction between **Residential (Orange)**, **Commercial (Dark Blue)**, **Industrial (Gray)**, and **Parks (Green)**. These colors must remain consistent across cards, the grid, and the resource bars.
- **Neutral Foundation:** A light gray background prevents eye strain during long sessions, with white cards providing high contrast for legibility.
- **Resource Indicators:** Specific colors are assigned to key metrics—Gold for money and a bright Yellow for Happiness—to differentiate them from the zoning colors.

## Typography

The system uses **Inter** for its exceptional legibility and modern, neutral character. 

- **Headlines:** Use Bold weights with slight negative letter-spacing for a compact, authoritative look.
- **Numerical Data:** Given the nature of incremental games, the `numeric-display` style is used for resource counts, ensuring numbers are easy to track at a glance.
- **Labels:** Use SemiBold or Bold in all-caps for category headers or small UI tags to provide high structural hierarchy.
- **Body:** Standardized at 14px for descriptions and tooltips to maximize content density without sacrificing readability.

## Layout & Spacing

The layout is built around a **functional 64px grid system**. 

- **The World Map:** A fluid, infinite grid where the base unit is 64x64px. Interaction happens in 2x2 blocks (128x128px cards).
- **The UI Overlay:** A fixed-position interface.
    - **Top Bar:** Contains persistent stats with a horizontal layout and 16px internal padding.
    - **Right Sidebar:** A 320px fixed-width container for the Store and Upgrades, utilizing a vertical stack.
- **Spacing Rhythm:** An 8px base unit (0.5rem) is used for all internal component spacing to maintain a clean, organized appearance.

## Elevation & Depth

Visual hierarchy is managed through **Tonal Layers** and **Soft Ambient Shadows**.

- **Level 0 (Background):** The infinite grid using `#E9ECEF` with `#CED4DA` lines.
- **Level 1 (Cards & Sidebars):** Pure white `#FFFFFF` surfaces. These use a very soft, diffused shadow (10% opacity, 8px blur) to appear slightly lifted from the grid.
- **Level 2 (Modals & Draggable Cards):** These represent the highest elevation. When a card is being dragged, its shadow deepens and expands to indicate it is "above" the city.
- **Interaction States:** Buttons use a flat, filled style that shifts slightly darker on hover, rather than changing elevation, to maintain the modern flat aesthetic.

## Shapes

The design uses **Soft** roundedness. 

A 4px (`0.25rem`) radius is the standard for most components, including grid cells and small buttons. This provides a friendly, modern feel while retaining the precision required for a grid-based game. Larger containers like Cards and Sidebar panels use a 12px (`0.75rem`) radius to soften the overall interface and make the UI feel approachable.

## Components

- **Action Buttons:** Large, solid blocks of color (`#4361EE`). Use white text and 4px corner radius. Primary buttons should have a subtle 2px bottom border in a darker shade to provide a "clickable" feel without full skeuomorphism.
- **Store Cards:** 128x128px preview area for the 2x2 grid card. Includes a rarity label at the top and a price button at the bottom. The background of the preview area should use a subtle pattern to indicate "Hidden" cards.
- **Resource Chips:** Small, horizontal pills found in the top bar. Each icon (Money, Citizens, etc.) is followed by the current value and a smaller "per/sec" indicator in a muted gray color.
- **Upgrade List:** Vertical rows in the sidebar. Each row contains a small icon, a title, a brief description, and a right-aligned purchase button. Use a 1px border or subtle background shift to separate items.
- **Demand Bars:** Triple-bar indicator (R/C/I). These are vertical or horizontal progress bars using the respective zone colors, centered at a neutral point to show positive/negative demand.
- **Input Fields:** Flat white backgrounds with a 1px `#CED4DA` border, shifting to `#4361EE` on focus.