# Urban Flow - City Builder Incremental

Juego web incremental de construcción de ciudades donde compras cartas con zonas urbanas, las rotas y las colocas en un grid infinito para construir una ciudad que genera recursos pasivamente.

Inspirado en la mecánica de colocación de cartas de **Sprawlopolis** combinado con sistemas de economía incremental.

## Jugar

Abrir `index.html` en un navegador moderno o:

```bash
npm run dev      # Servidor de desarrollo en localhost:3000
npm run build    # Build de producción → dist/
```

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Lit 3.x (Web Components) |
| Build | Vite 5.x |
| Renderizado | Canvas 2D API |
| Tests | Vitest 1.x |
| Persistencia | localStorage |
| Fuente | Inter (Google Fonts) |

## Características

- **Grid infinito** con cámara (pan con click derecho, zoom con scroll)
- **5 rarezas** de cartas: Común, Poco Común, Rara, Épica, Legendaria
- **3 variantes**: Normal (70%), Silver (25%, +10%), Gold (5%, +25%)
- **4 tipos de demanda**: Vivienda, Comercio, Trabajo, Recreación
- **Ciclo de impuestos** cada 10s con ingresos basados en adyacencia, bonos, ocupación y evolución
- **Sistema de inmigración** basado en felicidad, empleo y contaminación
- **12 edificios especiales** (Ayuntamiento, Parque Central, Puerto, etc.)
- **Tráfico vehicular** con simulaciones de commuting y emergencias
- **Sistema de prestigio** y meta-progresión (100 niveles de cuenta XP)
- **52 logros** en 10 categorías
- **12 sets de colección** con bonos acumulativos
- **Desafíos diarios** con rachas
- **Eventos programados** que modifican las reglas
- **Sistema de guardado** multi-slots con exportación/importación JSON
- **Ganancias offline** (hasta 8h al 50%)

## Comandos

```bash
npm run dev       # Desarrollo
npm run build     # Build producción
npm run preview   # Vista previa del build
npm run test:run  # Tests
```

## Estructura del Proyecto

```
src/
├── main.js                    # Entry point
├── game/                      # Lógica pura (sin DOM)
│   ├── GameState.js           # Estado centralizado + game loops
│   ├── Economy.js             # Cálculo de ingresos/demanda
│   ├── Grid.js                # Grid infinita
│   ├── Terrain.js             # Constantes de zonas
│   ├── Shop.js                # Generación de cartas/precios
│   ├── Penalties.js           # Decadencia, desastres
│   ├── Upgrades.js            # Mejoras
│   └── ...                    # Statistics, Achievements, Traffic, etc.
├── components/                # Web Components (Lit)
│   ├── app-view.js            # Componente raíz
│   ├── grid-view.js           # Canvas + cámara
│   ├── shop-panel.js          # Tienda de cartas
│   ├── upgrade-panel.js       # Panel de mejoras
│   ├── economic-dashboard.js  # Panel económico
│   └── ...                    # 25+ componentes
├── assets/
│   └── GameIcons.js           # Iconos SVG
└── styles/
    └── main.css               # Estilos globales
```

## Licencia

MIT
