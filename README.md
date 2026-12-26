# Aliyah Ross

My portfolio. I'm a computer engineer focused on FPGA design, embedded systems and hardware testing.

**Status:** being built. The tree below shows where everything goes, including parts that don't exist yet.

## Built with

- [Next.js](https://nextjs.org), React and TypeScript
- CSS Modules and CSS variables
- [three.js](https://threejs.org) for the 3D board and the 3D kitties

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

## Contact form

The form sends email through [Resend](https://resend.com). To try it for real, make a file called `.env.local` with a key
in it. Git ignores this file.

```
RESEND_API_KEY=your-key
```

Without a key the site works as usual, and the form says the message couldn't be sent.

## Structure

```
portfolio/
├── .github/workflows/        checks that run on every push
├── eslint/                   the coding rules, one file per topic
├── public/                   photos, resume PDF
├── scripts/                  photo clean-up, resume PDF
├── src/
│   ├── app/                  pages and API routes, kept thin
│   │   ├── about/
│   │   ├── api/              contact, github, today
│   │   ├── contact/
│   │   ├── design-system/    every color and shared part on one page
│   │   ├── kitties/          my kitties in 3D. Only the footer leads here
│   │   ├── projects/
│   │   │   └── [slug]/       one page design, shared by every project
│   │   └── resume/
│   ├── components/
│   │   ├── core/             building blocks that would work on any site
│   │   │   ├── BlockSides/
│   │   │   ├── Button/
│   │   │   ├── Card/
│   │   │   ├── CardLink/
│   │   │   ├── Field/
│   │   │   ├── FilterBar/
│   │   │   ├── Heading/
│   │   │   ├── Photo/
│   │   │   ├── SiteLink/
│   │   │   ├── SkipLink/
│   │   │   ├── TextLink/
│   │   │   └── Toast/
│   │   └── custom/           pieces made for this site, built from core
│   │       ├── about/        Certificate, HistoryCard, Post
│   │       ├── circuit/      PhotoChip, Trace, Via, Wiring
│   │       ├── contact/      ContactList
│   │       ├── designSystem/ ColorSwatch, FilterExample, Specimen, ToastExample
│   │       ├── diagrams/     Diagram, Drawing, LogicGates, NoiseFilter, Oscilloscope, PetFeeder, Pipeline, PipelineExplorer, RadioSchedule, TaskTimeline
│   │       ├── home/         AboutSummary, Hero, ProjectGrid, ProjectIndex
│   │       ├── layout/       Columns, ContactLinks, NapButton, NavLink, Page, PageHeader, Panel, Sheet, SiteHeader, ThemeToggle, TitleBlock
│   │       ├── projects/     PhotoGrid, ProjectCard, ProjectDetails, ProjectHeader, ProjectList, ProjectRow, ProjectSections, RepoList, SpecList
│   │       └── resume/       ResumeEntry, ResumeHeader, ResumeSection, SkillList
│   ├── content/
│   │   ├── posts/            one file per post
│   │   └── projects/         one file per project
│   ├── features/             larger interactive parts, each on its own
│   │   ├── board/            the 3D circuit board: turning, zooming, buttons and lights
│   │   ├── cats/             my kitties, their pictures, clothes, bowls, toys, games and fights
│   │   ├── catStudio/        my kitties in 3D: turning, zooming, poses and petting
│   │   ├── contact/          the contact form
│   │   ├── easterEggs/       hidden surprises. The list is in eggs.ts
│   │   └── live/             today in history, and my newest changes on GitHub
│   ├── server/               email, GitHub and Wikipedia
│   ├── shared/               site details and small helpers
│   └── styles/               colors, type and spacing
└── tests/                    tests for the project as a whole
```
