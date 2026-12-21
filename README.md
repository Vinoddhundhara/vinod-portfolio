# Vinod Dhundhara · 3D Developer Portfolio

An interactive 3D portfolio for **Vinod Dhundhara**, Full Stack Developer from Sirsa, Haryana, India.
Built with React, TypeScript and Three.js: light, soft colours, real 3D objects, and a layout that still works as a normal web page.

![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)

![Hero: the VINOD wordmark in 3D, with a glass capsule as the O](docs/screenshots/hero.jpg)

## Highlights

- **3D wordmark.** "VINOD" is cut in 3D from the same font as the page, with a glass capsule as the O. On phones it stacks into two lines.
- **One canvas, tied to the page.** A single WebGL canvas sits behind the page, and every 3D object follows an HTML element. The layout stays real HTML and CSS: responsive, selectable and readable by screen readers.
- **Skills as a keyboard.** Twelve skills on a 3D keypad. Press a key, or pick a chip, to see what the skill is used for and what it connects to.
- **Projects on their own devices.** Each project sits on a device you can drag to turn: a commercial display, a browser window, a phone, a wide screen and a laptop. The Easyboard and OTT screens play a looping video drawn on the GPU, with Play and Pause.
- **Project detail view.** Opens a project with its features. Arrow keys move between projects, Esc closes, and links like `#project-ott` open a project directly.
- **About, Journey and Contact.** A flipping screen in About, a timeline of study and work, and a contact form that opens your email app with the message filled in.
- **Built for phones.** Projects, principles and skills become rows you swipe, so there is less scrolling. Phones get a lighter render quality.
- **Accessible.** A skip link, full keyboard use, and calmer motion when the system asks for reduced motion. Without WebGL, or with `?plain` in the URL, a plain version with the same content loads. If the 3D layer fails, the plain version takes over.
- **Fast first load.** The 3D code is split into its own file and loads separately, so the page itself starts small.

## Screenshots

| Skills | Projects |
|---|---|
| ![Skills shown as a 3D keyboard](docs/screenshots/skills.jpg) | ![The OTT project on a curved wide screen](docs/screenshots/projects.jpg) |

| Project detail | On a phone |
|---|---|
| ![OTT project detail with Pause video button](docs/screenshots/detail.jpg) | <img src="docs/screenshots/phone-hero.jpg" alt="Hero on a phone" width="180"> <img src="docs/screenshots/phone-work.jpg" alt="Projects as a swipe row on a phone" width="180"> |

## Sections

| Section | What is in it |
|---|---|
| Hero | The 3D wordmark, role, tagline and links to work and contact |
| About | Who I am, how I work, with key facts and a flipping 3D screen |
| Skills | Twelve skills on a 3D keyboard |
| Work | Easyboard, CareLoop, Smart Healthcare, OTT Streaming and IntentGuard |
| Journey | Diploma, B.Tech, Evnevo Technologies and problem solving |
| Contact | Email, GitHub, LinkedIn, LeetCode and a message form |

## Tech stack

| Area | Tools |
|---|---|
| Framework | React 19, TypeScript, Vite 7 |
| 3D | Three.js, React Three Fiber, Drei, custom GLSL shaders |
| Motion | GSAP, Motion, Lenis smooth scrolling |
| Styling | Tailwind CSS 4 |
| State | Zustand |
| Fonts | Unbounded, Figtree and JetBrains Mono (self-hosted with Fontsource) |

## Getting started

You need Node.js 20.19 or newer. The repo pins Node 24 in `.node-version`.

```bash
git clone https://github.com/Vinoddhundhara/vinod-portfolio.git
cd vinod-portfolio
npm install
npm run dev
```

Then open the address Vite prints (by default http://localhost:5173).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with hot reload |
| `npm run build` | Type-checks, then builds the site into `dist` |
| `npm run preview` | Serves the built site locally |
| `npm run typecheck` | Runs the TypeScript checker only |
| `npm run glyphs` | Rebuilds the 3D letter outlines in `src/data/glyphs.json` from the Unbounded font |

To open the site on a phone on the same Wi-Fi, run `npm run build`, then `npm run preview -- --host`, and open the "Network" address it prints.

## Project structure

```text
src/
  App.tsx          page sections, loader, and the switch to the plain version
  core/            state, scrolling, drag handling, and linking 3D objects to HTML elements
  data/
    content.ts     every piece of text on the site
    glyphs.json    letter outlines for the 3D wordmark
  scene/           the 3D scene: wordmark, devices, keyboard, materials and shaders
  ui/              the HTML sections: Hero, About, Skills, Work, Journey, Contact
  styles/          global CSS and Tailwind
scripts/
  build-glyphs.mjs makes glyphs.json from the font
render.yaml        settings for deploying on Render
```

To change any text, edit `src/data/content.ts`.

## Deploy on Render

The repo includes a `render.yaml`, so Render fills in the settings itself.

1. In the Render dashboard, choose **New → Blueprint**.
2. Connect GitHub and pick this repository.
3. Choose **Apply**.

Render builds with `npm ci --include=dev && npm run build` and serves the `dist` folder as a free static site. Files in `/assets` are cached for a year, since their names change whenever their content does. Every push to `main` deploys again.

## Contact

- Email: [vinoddhundhara77@gmail.com](mailto:vinoddhundhara77@gmail.com)
- GitHub: [Vinoddhundhara](https://github.com/Vinoddhundhara)
- LinkedIn: [vinod-392073204](https://linkedin.com/in/vinod-392073204)
- LeetCode: [vinod_dhundhara](https://leetcode.com/u/vinod_dhundhara)
