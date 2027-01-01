# Aliyah Ross

This is the code of my portfolio, the website where I show my work. I'm a computer engineer focused on FPGA design,
embedded systems and hardware testing.

On the site you can:

- read about my projects, with a drawing for each one
- turn, zoom and press the buttons of a 3D model of a board I built
- read or download my resume
- get to know me and my three kitties
- play a 3D game with them
- send me a message

The code is public, so it's part of the portfolio too. I wanted the site itself to show how I work: organized, tested, and
with a bit of fun hidden inside.

**Status:** online at [aliyah.engineer](https://aliyah.engineer).

## Structure

```
portfolio/
├── .github/workflows/        checks that run on every push
├── docs/                     pictures for this file
├── eslint/                   the coding rules, one file per topic
├── public/                   photos, the board's picture, the resume PDF
├── scripts/
│   ├── photos/               adds a photo without its hidden data
│   └── resume/               prints the resume page to a PDF
├── src/
│   ├── app/                  pages and API routes, kept thin
│   │   ├── about/
│   │   ├── api/              contact, github, today
│   │   ├── contact/
│   │   ├── design-system/    every color and shared part on one page
│   │   ├── kitties/          my kitties in 3D. Only the footer leads here
│   │   ├── projects/
│   │   │   └── [slug]/       one page design, shared by every project
│   │   ├── resume/
│   │   ├── signal-run/       the mini game on its own
│   │   ├── icon.png          Kaneki, for the browser's tab
│   │   ├── layout.tsx        what every page has: the menu, the kitties and the easter eggs
│   │   ├── not-found.tsx     the page for addresses that don't exist
│   │   ├── opengraph-image.png  the picture that shows when someone shares a link
│   │   ├── page.tsx          the home page
│   │   ├── robots.ts         what search engines may read
│   │   └── sitemap.ts        the pages they should know about
│   ├── components/
│   │   ├── core/             building blocks that would work on any site
│   │   │   ├── BlockSides/
│   │   │   ├── Button/
│   │   │   ├── Card/
│   │   │   ├── CardLink/
│   │   │   ├── Dialog/
│   │   │   ├── Field/
│   │   │   ├── FilterBar/
│   │   │   ├── Heading/
│   │   │   ├── IconButton/
│   │   │   ├── Photo/
│   │   │   ├── SiteLink/
│   │   │   ├── SkipLink/
│   │   │   ├── TextLink/
│   │   │   └── Toast/
│   │   └── custom/           pieces made for this site, built from core
│   │       ├── about/        Certificate, HistoryCard, Post
│   │       ├── circuit/      PhotoChip, Trace, Via, Wiring
│   │       ├── contact/      ContactList
│   │       ├── designSystem/ ColorSwatch, DialogExample, FilterExample, Specimen,
│   │       │                 ToastExample
│   │       ├── diagrams/     Diagram, Drawing, LogicGates, NoiseFilter, Oscilloscope, PetFeeder,
│   │       │                 Pipeline, PipelineExplorer, RadioSchedule, TaskTimeline
│   │       ├── home/         AboutSummary, Hero, ProjectGrid, ProjectIndex
│   │       ├── layout/       Columns, ContactLinks, NapButton, NavLink, Page, PageHeader, Panel,
│   │       │                 Sheet, SiteHeader, ThemeToggle, TitleBlock
│   │       ├── projects/     PhotoGrid, ProjectCard, ProjectDetails, ProjectHeader, ProjectList,
│   │       │                 ProjectRow, ProjectSections, RepoList, SpecList
│   │       └── resume/       ResumeEntry, ResumeHeader, ResumeSection, SkillList
│   ├── content/              every text and photo on the site
│   │   ├── posts/            one file per post on the About page
│   │   └── projects/         one file per project
│   ├── features/             larger interactive parts, each on its own
│   │   ├── board/            the 3D circuit board
│   │   │   ├── Board/        the board on the page
│   │   │   ├── BoardKeys/    the list of its six buttons
│   │   │   ├── BoardNote/    what the picked part does
│   │   │   ├── parts/        the two boards, the lights, the buttons and their colors
│   │   │   ├── program/      what the lights do, step by step
│   │   │   └── view/         the camera, turning, zooming and sparks
│   │   ├── cats/             the kitties that walk around on every page
│   │   │   ├── CatFigure/    one kitty
│   │   │   ├── CatLayer/     all of them, on top of the page
│   │   │   ├── cat/          how a kitty moves, falls, changes clothes and picks its picture
│   │   │   ├── mind/         how they decide what to do: rules, games, friends and fights
│   │   │   ├── pictures/     the flipbook
│   │   │   ├── stage/        reads the page and draws every frame
│   │   │   ├── things/       bowls, litter box and toys
│   │   │   └── world/        what they know about the page
│   │   ├── catStudio/        the secret page with my kitties in 3D
│   │   │   ├── CatStudio/    the kitty with its buttons
│   │   │   ├── cat/          a kitty that moves, and the ones that sit
│   │   │   ├── props/        hearts, a moth and a treadmill
│   │   │   ├── seats/        a chair, a throne and a bed
│   │   │   └── studio/       the camera, turning and zooming
│   │   ├── contact/          ContactForm, SentNote
│   │   ├── easterEggs/       EasterEggs, EggSpot, Moth, TestPoint. The list is in eggs/eggs.ts
│   │   ├── live/             TodayInHistory, GitHubUpdates
│   │   └── signalRun/        the mini game on the page that doesn't exist, and on its own
│   │       ├── GameSwitch/   shows a page, and the game in its place once someone plays
│   │       ├── PlayButton/   the button that starts it
│   │       ├── SignalRun/    the game as the main part of a page
│   │       ├── attacks/      what a kitty does to the spark, one class for each
│   │       ├── game/         runs the game: time, keys, fingers, words and the best score
│   │       ├── kitties/      Kaneki, Lady and Muffin, and the boxes they hide in
│   │       ├── models/       shapes, surfaces, cardboard and circuit parts
│   │       ├── road/         decides what comes next, and how fast
│   │       ├── rules/        a run, the spark, the score and the goals
│   │       ├── scene/        the camera, light, sky, effects and the spark
│   │       ├── screens/      the menus, numbers and buttons around the picture
│   │       ├── sound/        effects and a song, made by the browser
│   │       ├── street/       the board on both sides of the road
│   │       ├── thingModels/  what each thing on the road looks like
│   │       └── things/       what happens when the spark touches it
│   ├── server/
│   │   ├── contact/          checks a message and emails it to me
│   │   └── news/             asks GitHub and Wikipedia
│   ├── shared/               small things that several parts use
│   │   ├── browser/          mouse and touch, what covers the page, reduced motion, page loading
│   │   ├── catModel/         the bodies, heads and collars of my kitties, made of cubes
│   │   ├── catMotions/       how they stand, walk, jump, wash and rest
│   │   ├── cats/             names, sounds, outfits and naps
│   │   ├── helpers/          numbers, dice and class names
│   │   ├── models/           building with cubes, and zooming
│   │   ├── projects/         the kinds of projects, drawings and colors
│   │   ├── requests/         what the browser and the server send each other
│   │   ├── site/             my details, the menu, and signals between features
│   │   └── theme/            light and dark mode
│   └── styles/               colors, type and spacing
└── tests/                    tests for the project as a whole
```

Each piece has its own folder with its code, its styles and its tests.

## Built with

- [Next.js](https://nextjs.org), React and TypeScript
- CSS Modules and CSS variables
- [three.js](https://threejs.org) for the 3D board, the 3D kitties and the game
- [Resend](https://resend.com) for the contact form

## How it works

### Pages

- **Content:** texts and photos live in `src/content`, apart from the design. A new project is one new file and one line
  in `projects.ts`. It then shows up on the home page and in the list, and gets its own page if it has enough details.
- **Pages:** most of the site is built ahead of time, so it loads fast. There's no database.
- **Drawings:** the circuit drawings are SVG code, not pictures, so they stay sharp and follow the colors of the site. The
  one on the processor's page explains each part when you pick it.
- **Light and dark mode:** a small script picks the right one before anything is drawn, so the page never flashes. It follows
  the visitor's system until they press the sun or moon button, and then remembers their choice.

### News

- **Today in history**, on the About page, comes from Wikipedia. My server looks for something about computing, science
  or engineering, and skips anything sad. The browser says which day it is, because the server may already be in tomorrow.
- **My newest changes**, on the Projects page, come from GitHub.
- Wikipedia's answers are kept for a day and GitHub's for an hour. If one of them doesn't answer, that part of the page
  just isn't there.

### Contact form

The browser and the server check a message with the same code, because anyone can skip the form. To stop spam, the server
turns away messages from other websites, messages sent within three seconds, and any that fill in a box people can't see. If
something goes wrong, the text stays in the form.

### Voxels

A voxel is a pixel in 3D: a small cube with one color. The 3D board and my kitties are built from thousands of them, a bit
like building blocks. These are Kaneki, Lady and Muffin on their own seats:

![Kaneki on a folding chair, Lady on a burning throne and Muffin in a green bed, all made of small cubes, turning from side to side](docs/voxel-kitties.webp)

And this is the board, with about 13,000 cubes:

<img alt="A red LaunchPad on a blue board with lights, six buttons and wires, made of small cubes" src="public/board.webp" width="600">

- **No 3D files.** The models aren't downloaded. Code puts every cube in its place, with helpers such as `addVoxel`,
  `fillBox` and `addLine` in [`voxels.ts`](src/shared/models/voxels.ts).
- **A model is a list.** Each entry is a place and a color. Adding a cube where there already is one replaces it, so stripes
  and patches are painted right over the fur.
- **Hidden cubes are left out.** A cube with others on every side can't be seen, so it's never drawn.
- **One drawing per part.** All the cubes of a part go to the graphics chip together, which keeps it fast.
- **Tiny color differences.** Each cube is a little lighter or darker than the next, so surfaces don't look flat. On the
  kitties, cubes in corners are darker too, which makes the shapes easier to see.
- **Joints.** For walking and jumping, a kitty is split into parts that bend at the hips, knees, neck and tail.

The kitties that walk around on the pages are made of the same cubes, but saved as [a flipbook](#the-flipbook).

### The 3D board

The page of my operating system, `/projects/real-time-operating-system`, has a model of the board I built. Its
lights follow a small copy of what my real program does: how long each task sleeps, and who waits for whom.

A picture holds its place until someone scrolls near it. Only then does three.js load, and browsers without 3D keep the
picture.

| Do this | What happens |
|---|---|
| Drag, or arrow keys | Turns the board |
| Scroll, pinch, or `+` and `-` | Zooms |
| Click a part, or `Enter` for the next one | Explains it |
| `1` to `6`, or click a button | Presses that button on the board |
| `0`, or click the reset switch | Starts the program over |
| `Escape` | Closes the explanation |

The keys work once the board is selected.

### The kitties

Kaneki, Lady and Muffin are my real kitties, and they walk around on every page but the secret one and
the game.

- **Where they sit:** the tops of cards, photos and the footer. The page marks those with `data-perch`. A few times a second
  the kitties read where everything is, and stay out of the way of text, links and buttons.
- **What they decide:** every quarter of a second, each one looks at the cursor, the toys and the others, and picks what
  to do.
- **How they talk to the page:** features don't know each other. They send signals, such as "a kitty was petted", and
  whoever cares listens.
- **When they load:** after the page itself is done, so they never slow it down.

#### The flipbook

The kitties on the pages aren't live 3D. I built and animated them in 3D first, and then saved each pose as a small picture.
The site flips through those pictures like a flipbook. These eight make Kaneki walk:

![Eight pictures of Kaneki walking, each a little further into the step](docs/flipbook-pictures.webp)

At 11 pictures per second, they look like this:

![Kaneki walking](docs/flipbook-walk.webp)

- **One sheet per outfit.** Each kitty has three: [plain](src/features/cats/pictures/kaneki.webp),
  [gown and cap](src/features/cats/pictures/kaneki-graduate.webp), and
  [glasses and a book](src/features/cats/pictures/kaneki-scholar.webp).
- **8 columns and 14 rows** of 256 by 256 pixels. Each row is a kind of motion: sitting, walking, running, washing, resting,
  playing, moods, falling, climbing and being friends. The last four rows are for changing clothes, so they're empty on the
  plain sheet.
- **Different speeds.** Walking shows 11 pictures per second, running 17, and napping about one.
- **The sitting row isn't a motion.** Its pictures look in different directions, which is how a kitty follows the
  cursor. One is a blink.
- **They're only drawn facing right.** To go left, the picture is mirrored.
- **Fights, toys and bowls** have their own small sheets.
- **No flicker.** The old picture stays until the next sheet is ready, so a kitty never disappears while it gets dressed.

Why not live 3D everywhere? It would load three.js on every page and keep the graphics chip busy the whole time, which
drains phone batteries. Pictures are also easy to place, click and drag. The downside is that the kitties can only do poses
that I saved.

### Signal Run

An address that doesn't exist leads to a page called "No connection". A button there puts a game in its place: a
tiny spark races over a giant circuit board, and three giant kitties in cardboard boxes would like to play with it. The
footer lists it under "Mini games", which leads to its own page, `/signal-run`.

| Do this | What happens |
|---|---|
| Left and right, or swipe | Changes lanes |
| `Space`, or tap | Jumps |
| Down, or swipe down | Ducks |
| `Shift`, or the Dash button | Goes right through everything, once there are enough bits |
| `E`, or the yarn button | Rolls the yarn. All three kitties run after it |
| `P` or `Escape` | Pauses. `P` goes on, and the pause screen has a way out |

- **Rules and pictures are apart.** A run in [`run.ts`](src/features/signalRun/rules/run.ts) knows nothing about 3D or sound.
  It says what happens, and the rest of the game shows it. So a test can play it without a screen.
- **One class for each idea.** Every attack, every kind of obstacle and every kitty has its own class, and only says what
  makes it special. The rest comes from the class it extends.
- **Always a way through.** A test plays twelve roads for four minutes each, as a careful player who only sees half a second
  ahead. It may get hit once at most.
- **It only loads for people who want it:** once they press Play, or open its page. It stops completely when they leave. The
  kitties on the page wait meanwhile.
- **Slow devices** get fewer pixels first, and then no shadows.
- **No files.** The models, the pictures on them, the sounds and the song all come from code.

### Security

- Every page tells the browser to load scripts, styles and pictures only from my own site, and other websites can't show my
  pages inside theirs. The rules are in [`next.config.ts`](next.config.ts).
- The site never asks for the camera, the microphone or a location, so those are turned off.

### Visitors who want less

- With reduced motion turned on in the system settings, the kitties sit still.
- "Let the kitties nap" in the footer puts them to sleep. They stay asleep on the next visit, until someone wakes them.
- Links, buttons, the board and petting work with a keyboard, and there's a link that skips the menu.

## Easter eggs

Spoilers! Each of these shows a message at the bottom of the screen.

| Easter egg | Where | How to find it |
|---|---|---|
| Binary | The footer | Click `01000001 01010010`. It says AR, my initials. |
| Test points | The photo on the home page | Click `TP1` or `TP2`. Each one has its own message. |
| The moth | The Projects page | Click the tiny moth. It flies away, and comes back after six seconds. |
| Meow | Any page | Type `meow`, but not in a text box. The kitties answer, unless they're napping. |
| All three kitties | Any page | Pet Kaneki, Lady and Muffin. They don't have to be on the same page. |
| Board test | The operating system's page | Press the board's buttons 1 to 6 in order. |

The list is in [`eggs.ts`](src/features/easterEggs/eggs/eggs.ts). Setting `isOn` to `false` turns one off.

### The secret page

Click "Kitties not drawn to scale." in the footer, or go to `/kitties`. My kitties are there in live 3D, one at a time,
each with its own seat: Kaneki has a chair, Lady a burning throne and Muffin a bed.

- Drag or use the arrow keys to turn them, scroll or pinch to zoom, and click or press `Enter` to pet them.
- There are 14 poses, from "Loaf" to "Knock it off".

### Things the kitties do

| Do this | What happens |
|---|---|
| Click a kitty | It rolls over, with hearts and its own sound: Kaneki purrs, Lady says "Mrow!" and Muffin says "Meep." |
| Move the mouse near them | One comes over, and another one takes a turn later |
| Drag a kitty and let go | It turns over in the air, lands on its feet on a box, and glares at you |
| Drop two kitties close together | They growl, hiss, and fight in a cloud of dust. The loser jumps away and sulks. |
| Let someone walk past Lady | She hisses. She never loses a fight, either. |
| Click a toy | Tosses the yarn ball, the toy mouse or the feather, and the closest kitty chases it |
| Hold a toy in the air | A kitty leaps for it |
| Leave them alone | They wash, loaf, stretch and nap. Sometimes they play tag or patty-cake, groom each other or cuddle. |

And some that depend on the page:

- **Home:** one kitty may be napping in a tiny spot in the headline.
- **Project cards and drawings:** they put on glasses and read a book.
- **About:** they wear a gown and a cap around my graduation. If one goes straight from there to a project, it throws
  its cap first. Each one also likes to sit on its own photo.
- **Resume:** they beg for food. The PDF's file name does, too.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The design system is at http://localhost:3000/design-system.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you work on it |
| `npm run check` | Runs every check below, one after another |
| `npm run lint` | Checks the coding rules |
| `npm run types` | Checks the types |
| `npm run test` | Runs the tests |
| `npm run build` | Builds the finished site |
| `npm run resume` | Prints the resume page to the PDF people download. Run `npm run build` and `npm start` first. |
| `npm run photo -- <file> <name>` | Adds a photo without its location or other hidden data. Add `--flip` for mirrored selfies. |

The same checks run on GitHub after every push.

### Sending real email

The contact form needs a key from Resend. Put it in a file called `.env.local`, which Git ignores:

```
RESEND_API_KEY=your-key
```

Without a key the site works as usual, and the form says the message couldn't be sent.

## Small details

- Every photo loses its location, date and camera before it goes in. A test checks that none of it is left.
- The resume PDF is a print of the resume page, so the two always match. A test checks that it's one page.
- The tests also check that text is easy to read on every background, in light and dark mode.
- The coding rules are checked by code, too. For example, `shared` can't import from a feature, and no feature can import
  from another one.
- The page for addresses that don't exist has a gap in its circuit.
