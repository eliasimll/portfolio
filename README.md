# Elias, in sand

![The name Elias written in golden sand on a dark red metal plate](site/share.jpg)

**See it live: [eliasimll.vercel.app](https://eliasimll.vercel.app)**

My portfolio is a metal plate covered in sand. Strike it and it sings, and the sand gathers into my name, my work and the languages I speak.

I'm Elias. I'm 19, I live in Béjaïa and I study artificial intelligence at ENSIA, in Algiers. I design and build websites for businesses that sell on Instagram.

## Things to try

- **Strike the plate.** A ring crosses the sand and rewrites my name in Arabic and Tifinagh.
- **Drag across it.** The plate rings on a note and the sand settles into the pattern of that note.
- **Watch a shop.** My finished site plays as a film, starting from its own opening.
- **Try to peek.** Three more sites aren't finished, so they stay under the sand. You can ask. The sand answers in three languages.
- **Write a name.** At the end, type your shop's name and the sand writes it.

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install and nothing to build.

```sh
git clone https://github.com/eliasimll/portfolio.git
cd portfolio
node serve.mjs
```

Then open http://localhost:4319. The twelve prototypes are at http://localhost:4319/prototypes/.

## How the sand works

There are 291,600 grains on a computer and 160,000 on a phone. Each one has its own position, and a WebGL2 shader moves them all on every frame.

- **Patterns.** When a plate vibrates, sand leaves the parts that move and collects along the lines that stay still. These are called Chladni figures, and every finished shop on the page has its own.
- **Words and logos.** A drawing is turned into a list of points, and every grain is given one to travel to.
- **Changes.** A new order spreads as a ring from the place you touched. Grains the ring has passed follow the new drawing, and the others still follow the old one.
- **Sound.** The Web Audio API plays five tones together to imitate struck metal. Nothing plays until you touch the plate.

The page also works by keyboard, shows finished pictures without movement if you prefer reduced motion, and falls back to plain type when WebGL2 isn't available.

| File | What it does |
|---|---|
| [`index.html`](index.html) | The page |
| [`site/sand.js`](site/sand.js) | The grains, the light on them and the lettering |
| [`site/main.js`](site/main.js) | What the sand does in each section, and touch, mouse and keyboard |
| [`site/stage.js`](site/stage.js) | Can open a real site inside the page |
| [`site/sound.js`](site/sound.js) | The voice of the plate |
| [`shared/`](shared) | Fonts, logos, libraries and my project details |

## The sites

| Site | What it is | Built with |
|---|---|---|
| [Crochet by Nes](https://crochet-by-nes.pages.dev) | Handmade crochet, made to order | React, TypeScript, FastAPI, PostgreSQL |

Three more are on the way. They'll appear here when they're finished.

## Twelve ideas before this one

Sand is one of twelve prototypes with the same content and completely different art directions. They are all still here.

| | | |
|---|---|---|
| [![Descent](shared/covers/1-descent-0.webp)](prototypes/1-descent)<br>**Descent**, a paper relief map | [![Loom](shared/covers/2-loom-0.webp)](prototypes/2-loom)<br>**Loom**, a carpet that weaves itself | [![La Rue](shared/covers/3-rue-0.webp)](prototypes/3-rue)<br>**La Rue**, a street in Algiers |
| [![The Pack](shared/covers/4-pack-0.webp)](prototypes/4-pack)<br>**The Pack**, holographic cards | [![Elastic](shared/covers/5-stretch-0.webp)](prototypes/5-stretch)<br>**Elastic**, letters that stretch | [![Studio](shared/covers/6-studio-0.webp)](prototypes/6-studio)<br>**Studio**, paper under studio light |
| [![Piscine](shared/covers/7-piscine-0.webp)](prototypes/7-piscine)<br>**Piscine**, a swimming pool | [![Echo](shared/covers/8-echo-0.webp)](prototypes/8-echo)<br>**Echo**, 1960s posters | [![Angle](shared/covers/9-angle-0.webp)](prototypes/9-angle)<br>**Angle**, posters painted on a building |
| [![Clay](shared/covers/10-clay-0.webp)](prototypes/10-clay)<br>**Clay**, plasticine in stop motion | [![Sand](shared/covers/11-sand-0.webp)](prototypes/11-sand)<br>**Sand**, the first version | [![Learner](shared/covers/12-learner-0.webp)](prototypes/12-learner)<br>**Learner**, a neural network that draws |

## Made with

HTML, CSS, JavaScript, WebGL2 and the Web Audio API, with [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling. Some prototypes also use Three.js, GSAP and cannon. The page is set in Kufam and Noto Sans Tifinagh.

## Write to me

If you sell something and need a site, or want to talk about any of this:

- Email: [eliasimloul@gmail.com](mailto:eliasimloul@gmail.com)
- Instagram: [@eliasimll](https://www.instagram.com/eliasimll/)
