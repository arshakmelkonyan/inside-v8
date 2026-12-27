<div align="center">

# Inside V8

### Explore the JavaScript engine, one layer at a time.

An interactive, bilingual visual guide to how V8 runs JavaScript.

**[Explore the live website](https://inside-v8.vercel.app/)** · [Mobile edition](https://inside-v8.vercel.app/?mobile) · [Run locally](#run-locally) · [What you will learn](#what-you-will-learn)

`HTML` · `CSS` · `JavaScript` · `Python` · `English / Հայերեն`

<a href="https://inside-v8.vercel.app/"><img src="docs/screenshots/armenian-intro.png" alt="Inside V8 introduction with the eight-layer illustrated chip and Armenian interface" width="960"></a>

</div>

## About

V8 is the JavaScript engine used by Chrome and Node.js. Inside V8 turns its internal concepts into an illustrated, interactive course. A single photo-filter example connects the lessons: follow an instruction from a click in the browser all the way to the processed pixel.

The project is built for curious beginners as well as readers who want to go deeper. The engine diagrams are teaching models, not a live trace of V8 internals.

The same link opens the mobile reader on phones and tablets and the desktop reader on computers. Rotating a phone or resizing a window keeps the current edition. Use `?mobile` or `?desktop` to preview an edition explicitly. The mobile edition has seven chapters, touch-friendly illustrations and short checks; the full JavaScript playground remains in the desktop edition.

## What you will learn

| Chapter | Topic |
| :-- | :-- |
| 01 | The engine — what V8 does |
| 02 | The beginning — how V8 evolved |
| 03 | The parser — syntax trees, bindings and expressions |
| 04 | Ignition — instructions and bytecode |
| 05 | Memory — stack, heap, views and buffers |
| 06 | Optimization — why repeated code can run faster |
| 07 | Garbage collection — reachability and memory reuse |
| 08 | Playground — experiment with JavaScript and image pixels |

## Features

- **Interactive chip stack:** flip through the eight illustrated chapter previews before entering the course.
- **English & Armenian:** lessons, diagram captions, interface and 90 glossary terms. Code and programming terms retain their usual English spelling.
- **Beginner / Deep Dive:** switch between explanations at different levels.
- **Hands-on visualizations:** step through diagrams, manipulate image pixels and run JavaScript in the playground.
- **Light and dark themes:** reading preferences are saved locally where browser storage is available.
- **Offline-friendly:** the complete app runs in one standalone HTML file, with its own fonts and parser bundled. On narrow or short screens the site uses a simpler cover; reduced-motion preferences are respected.

<p align="center"><img src="docs/screenshots/parser-lesson.png" alt="Interactive parser lesson showing an expression and pixel value changing in response to a slider" width="900"></p>

## Run locally

No package installation, server or account is needed. Download `index.html` and open it in a modern browser, or clone the repository:

```bash
git clone https://github.com/arshakmelkonyan/inside-v8.git
cd inside-v8
```

Open `index.html` in your browser. To regenerate it after editing the source, use Python 3:

```bash
python3 build.py
```

The build uses only local files and Python's standard library. The build generates `index.html` (desktop) and `mobile/index.html` (mobile). Both can also be opened offline; for a direct mobile preview, open `mobile/index.html`.

## Repository structure

```text
inside-v8/
├── index.html          # Complete, generated website
├── build.py            # Builds index.html from the modular source
├── book/               # Course, diagrams, reader, playground and fonts
├── flip/               # Interactive chip-stack introduction and motion
├── language/           # English/Armenian translations and typography
├── mobile/             # Dedicated mobile reader, source, fonts and build
└── docs/screenshots/   # Screenshots of the current version
```

Edit the modular source instead of the generated HTML. Older designs and releases are preserved in [Git tags](https://github.com/arshakmelkonyan/inside-v8/tags); they are not part of the current website's source tree.

## References and credits

- [V8 documentation](https://v8.dev/docs) and [V8 engineering blog](https://v8.dev/blog) — further reading on the actual engine.
- [Acorn](https://github.com/acornjs/acorn) — bundled JavaScript parser; MIT notice included in `book/vendor/acorn.js`.
- Source Sans 3, Source Serif 4 and Noto Armenian fonts — SIL Open Font License notices in [`book/fonts/`](book/fonts/).

Inside V8 is an independent educational project, not an official V8 or Google product. Third-party components retain their own licenses. No project-wide open-source license has been selected.
