# Cellular Automaton Lab

[![Live Demo](https://img.shields.io/badge/🎮_Live_Demo-Play_on_GitHub_Pages-2ea44f?style=for-the-badge)](https://olamideakinade.github.io/cellular-automaton-lab/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Olamideakinade/cellular-automaton-lab)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

![Project Snapshot](preview.svg)

> 🚀 **Live Demo Available:** Test and play this project live right now: **[https://olamideakinade.github.io/cellular-automaton-lab/](https://olamideakinade.github.io/cellular-automaton-lab/)**

Cellular Automaton Lab is a lightweight, dependency-free browser simulation engine for visualizing discrete dynamical systems. It implements classic grid-based update rules including Conway's Game of Life, Wireworld, Brian's Brain, and elementary 1D cellular automata.

## Key Capabilities

- **Multiple Rule Sets**: Pre-configured support for Life (B3/S23), Wireworld (electronics simulation), Brian's Brain (oscillating patterns), and custom neighborhood rule evaluation.
- **High-Performance Rendering**: Direct HTML5 Canvas 2D context manipulation with viewport panning, zooming, and optimized update loops.
- **Preset Library**: Instant loading of classic configurations such as glider guns, oscillators, memory cells, and logic gates.
- **Custom Rule Builder**: Edit birth/survival conditions and neighborhood radiuses dynamically.
- **State Persistence**: Export and import grid states via JSON or compressed run-length encoded (RLE) strings.

## Quickstart

Clone the repository and serve the root directory via any static file server:

```bash
git clone https://github.com/Olamideakinade/cellular-automaton-lab.git
cd cellular-automaton-lab
python3 -m http.server 8080
```

Open `http://localhost:8080` in any modern web browser.

## Architecture & Design

- `index.html`: Structural markup, control panel layout, and canvas viewport container.
- `style.css`: Clean, utilitarian UI styled with system fonts and dark-mode defaults.
- `engine.js`: Core simulation state, toroidal grid management, and rule evaluation loops.
- `app.js`: DOM event binding, render loop orchestration, preset definitions, and import/export utilities.

## License

MIT
