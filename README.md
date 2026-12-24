# WindowsXP

An interactive 3D tribute to the desktop of 2001, built with React, Three.js and GSAP.

![The computer desk standing on the hill](docs/screenshots/hero.jpg)

## Overview

WindowsXP takes a famous desktop background and turns it into a place. A computer desk stands on a green hill under a moving sky. Visitors scroll around the monitor, open the tower, type on the 3D keyboard and send a disc into the drive. Then they press **start**, the camera flies into the screen, and a complete, working desktop takes over the browser window.

The visual concept is inspired by [winxp.vercel.app](https://winxp.vercel.app/). This project is an original implementation: the code, 3D models, icons, wallpaper and music were all created for it.

> This is an independent tribute. It is not made by, affiliated with, or endorsed by Microsoft. Windows and Windows XP are trademarks of Microsoft Corporation.

## Project Objectives

- Recreate the look and feel of a classic desktop as an explorable 3D scene.
- Connect the 3D world and the interface, so that actions in one appear in the other.
- Provide programs that really work, rather than static mock-ups.
- Build every model and texture in code, without downloaded 3D assets.
- Stay usable on desktop, tablet and mobile, including devices without WebGL.

## Features

### The hill

| Chapter | What the visitor can do |
| --- | --- |
| The Hill | See the full scene, then start immediately or walk around it first |
| Monitor | Switch the screen on and off, or click it to sit down |
| Inside the PC | Slide the side panel away and inspect five components |
| Keyboard | Type on a physical keyboard, or click the 3D keys, and see the text on the 3D monitor |
| Discs | Choose one of four discs, which flies into the drive and starts its tune |
| Sit down | Watch the chair roll into place, then enter the desktop |

- The 3D monitor is painted from the same state as the desktop, so open windows, wallpaper and colour scheme match.
- Text typed on the hill opens in Notepad after sitting down.
- The speaker cones move with the music.

### The desktop

| Program | Capabilities |
| --- | --- |
| My Computer | Folders, history, tiles and details views, rename, delete and restore |
| Notepad | Create, open, save and download notes, word wrap, time and date, status bar |
| Paint | Nine tools, four sizes, 28 colours, undo and redo, flip, invert, save and download as PNG |
| Minesweeper | Three levels, safe first click, chording, keyboard control and best times |
| Media Player | Four generated tunes, seek, volume, balance, ten-band equaliser, presets, spectrum and playlist |
| Internet Explorer | Built-in pages with history and favourites. Outside addresses open in a new browser tab |
| Picture Viewer | Browse saved pictures and send them to Paint |
| Display Properties | Three wallpapers and three colour schemes |
| System Properties | Basic information reported by the current browser |

The desktop also includes draggable and resizable windows, a taskbar, a start menu, a context menu, lasso selection, a Recycle Bin, a notification balloon, and boot, stand-up and turn-off sequences.

## Technologies Used

| Technology | Version | Role |
| --- | --- | --- |
| [React](https://react.dev/) | 19 | User interface and component structure |
| [Vite](https://vite.dev/) | 8 | Development server and production build |
| [Three.js](https://threejs.org/) | 0.188 | 3D rendering |
| [React Three Fiber](https://r3f.docs.pmnd.rs/) | 9 | React renderer for Three.js |
| [Drei](https://drei.docs.pmnd.rs/) | 10 | Environment, rounded boxes, cursor and performance helpers |
| [GSAP](https://gsap.com/) with `@gsap/react` | 3 | Camera flight, case, disc and interface animation, with ScrollTrigger |
| [Lenis](https://lenis.darkroom.engineering/) | 1 | Smooth scrolling |
| [Zustand](https://zustand.docs.pmnd.rs/) | 5 | Shared state for the hill and the desktop |
| Libre Franklin | Variable | Self-hosted display typeface, through Fontsource |
| Web Audio API | Browser | Music sequencer, equaliser and system sounds |
| Node.js test runner | Built in | Unit tests |

## UI/UX Design

- **One visual language.** The scroll page already uses the taskbar, window frames and start button of the desktop, so the change from page to desktop feels continuous.
- **A real location.** The wallpaper is a render of the same hill with the desk removed.
- **Direct interaction.** The screen, power button, keys, case panel, components and disc cases respond to clicks and taps. The panel for each chapter also offers standard HTML controls.
- **Always a way through.** The start button is available from every chapter, and the boot screen can be skipped.
- **Accessibility.** Programs use labelled controls and visible focus styles. Dialogs keep keyboard focus, Minesweeper can be played with the keyboard, and `prefers-reduced-motion` shortens camera and page motion.

## Project Architecture

The application has three layers that share two small stores.

```mermaid
flowchart LR
  Story["Story<br/>scrolling HTML page"] --> Exp[("experience store")]
  Scene["Scene<br/>React Three Fiber"] <--> Exp
  Exp --> Desktop["Desktop<br/>windows and programs"]
  Desktop <--> Desk[("desktop store")]
  Desk -->|"paints the monitor"| Scene
  Desk <--> Storage[("localStorage")]
  Audio["Audio engine"] --> Scene
  Audio <--> Desktop
```

| Part | Responsibility |
| --- | --- |
| `experience` store | Current mode, chapter, monitor power, typed text and selected disc |
| `live` object | Per-frame values such as scroll progress, kept outside React to avoid re-rendering |
| `desktop` store | Windows, files, preferences and dialogs |
| `CameraRig` | Moves between the shots in `src/data/shots.js` and flies into the monitor |
| `screenPainter` | Draws the current desktop on the canvas texture of the 3D monitor |
| `audio` | One audio graph shared by the 3D discs and Media Player |

## Installation

### Requirements

- [Node.js](https://nodejs.org/) 20.19 or newer in version 20, or 22.12 and later
- npm, which is included with Node.js
- A modern browser. WebGL 2 is needed for the 3D scene

### Install the dependencies

Run this command in the project folder:

```bash
npm install
```

## Getting Started

Start the development server:

```bash
npm run dev
```

Then open `http://localhost:5260`.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build in `dist` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests for Minesweeper and the Paint fill tool |

## Project Structure

```text
windowsxp/
├── docs/screenshots/      Images used in this document
├── public/                Favicon and wallpaper
├── src/
│   ├── apps/              Desktop programs
│   ├── data/              Chapters, camera shots, tunes and window defaults
│   ├── desktop/           Window manager, taskbar, start menu, dialogs and icons
│   ├── lib/               Audio, geometry, terrain, textures and game logic
│   ├── scene/             3D models, sky, meadow, lighting and camera
│   ├── store/             Zustand stores
│   ├── story/             Scroll page and loader
│   ├── styles/            Base, page and desktop styles
│   ├── App.jsx            Combines the three layers
│   └── main.jsx           Entry point
├── tests/                 Unit tests
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

No environment variables, accounts or API keys are required.

| Setting | Location |
| --- | --- |
| Development and preview port (`5260`) | `vite.config.js` |
| Grass density, shadow size and pixel ratio | `src/lib/quality.js` |
| Camera position for each chapter | `src/data/shots.js` |
| Chapter text and component notes | `src/data/chapters.js` |
| Tunes | `src/data/tunes.js` |
| Default window sizes | `src/data/apps.js` |

Two URL parameters help during development:

| Parameter | Effect |
| --- | --- |
| `?quality=low`, `medium` or `high` | Overrides the detected quality level |
| `?wallpaper` | Shows the camera view used to render the wallpaper |

## Screenshots & Preview

| Inside the PC | Keyboard |
| --- | --- |
| ![The open tower with its components](docs/screenshots/tower.jpg) | ![Text typed on the keyboard appearing on the monitor](docs/screenshots/keyboard.jpg) |

| Discs | Monitor |
| --- | --- |
| ![A disc flying towards the drive](docs/screenshots/discs.jpg) | ![The monitor showing the live desktop](docs/screenshots/monitor.jpg) |

| Desktop and start menu | Browser and Media Player |
| --- | --- |
| ![The desktop with the start menu open](docs/screenshots/desktop.jpg) | ![Several programs open on the desktop](docs/screenshots/programs.jpg) |

<div align="center">

<img src="docs/screenshots/mobile.jpg" alt="The hill, the open tower and the desktop on a phone" width="720">

</div>

## Video Presentation

A video presentation is not included in the repository at this time.

## Performance & Optimization

- **Quality levels.** The graphics chip is checked at startup, and grass density, shadow resolution and pixel ratio are set to match.
- **Adaptive resolution.** Rendering resolution is reduced when the frame rate drops.
- **Paused rendering.** The 3D scene stops rendering completely while the desktop is open.
- **Instancing.** Grass, flowers, keys and key legends are drawn as instanced meshes.
- **Shadows on demand.** The shadow map is updated only while something is moving.
- **Asynchronous shader compilation.** Shaders are compiled behind the loader, with a time limit so that the scene always starts.
- **Shared resources.** Objects reuse one set of materials, and one noise texture drives clouds, cloud shadows and wind.
- **Code splitting.** The 3D scene is loaded separately from the interface.

## Responsive Design

| Device | Behaviour |
| --- | --- |
| Desktop | Text panels beside the scene, with free-floating windows |
| Tablet | In portrait, panels move to the bottom and the camera uses its own framing |
| Mobile | Larger controls, icon-only taskbar buttons, and programs that open maximised |

On touch devices, icons open with a single tap. Minesweeper supports long-press flags and a dedicated flag mode. If WebGL 2 is unavailable, a still image replaces the scene, and the page and desktop remain usable.

## Security

- The project is entirely client-side, with no backend, accounts, analytics or tracking.
- Notes, pictures, best times and preferences are stored only in the browser's `localStorage`.
- Text entered by the user is rendered through React as text, never as HTML.
- The built-in browser accepts only `http` and `https` addresses, and opens them in a new tab with `noopener` and `noreferrer`.
- Fonts are self-hosted, so no third-party requests are made at runtime.

Data in `localStorage` is not encrypted. It should not be used for sensitive information.

## Future Improvements

- Opening files from the visitor's device in Notepad and Paint.
- Folders created by the user in My Documents.
- A screen saver that also runs on the 3D monitor.
- An evening version of the hill.
- Automated browser tests for the desktop programs.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
