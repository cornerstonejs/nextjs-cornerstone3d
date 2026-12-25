# Cornerstone3D with Next.js

A small [Next.js](https://nextjs.org) project (App Router, TypeScript, Tailwind CSS) that shows medical images with
[Cornerstone3D](https://github.com/cornerstonejs/cornerstone3D).

| Package       | Version       |
| ------------- | ------------- |
| Next.js       | 16            |
| React         | 19            |
| Cornerstone3D | 6.0.0-beta.35 |

## Getting started

You need npm and Node.js 20.19, 22.13, 24 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. There are two pages:

1. `/` shows a CT in the sagittal plane, with tools for scrolling, window level, pan, zoom and length.
2. `/polyseg` shows the CT in two planes. Paint in one of them, then press **Convert to 3D**. PolySeg turns the
   labelmap into a surface, and updates it after each stroke.

## Scripts

| Command             | What it does                |
| ------------------- | --------------------------- |
| `npm run dev`       | Development server          |
| `npm run build`     | Production build            |
| `npm start`         | Serves the production build |
| `npm run lint`      | ESLint                      |
| `npm run typecheck` | TypeScript                  |

## Where to look

| File                                    | What it shows                                                        |
| --------------------------------------- | -------------------------------------------------------------------- |
| `app/Viewer.tsx`                        | A viewport from start to clean-up: load, tools, resize, errors       |
| `app/polyseg/Viewer.tsx`                | Three viewports, a labelmap, a brush and a surface                   |
| `lib/initCornerstone.ts`                | Sets up Cornerstone3D once, also when React mounts a component twice |
| `lib/createImageIdsAndCacheMetaData.ts` | Reads the metadata of a series from a DICOMweb server                |
| `next.config.mjs`                       | The one setting that Turbopack needs for Cornerstone3D               |

## What is special for Next.js

- **The viewers are client components.** All work with Cornerstone3D happens in an effect, so it runs in the browser
  only. Next.js still imports the package when it renders a page on the server, which Cornerstone3D 6 allows. If you
  render pages at request time and want to keep it out of your server, load the viewer with
  [`next/dynamic` and `ssr: false`](https://nextjs.org/docs/app/guides/lazy-loading#skipping-ssr).
- **Turbopack needs one setting**, `fs: { browser: false }`. It finds the workers and the WebAssembly files, also those
  of PolySeg, by itself.
- **Sub path.** To serve the application under `/viewer`, set `BASE_PATH` for the build and for the server:

  ```bash
  BASE_PATH=/viewer npm run build
  BASE_PATH=/viewer npm start
  ```

## Learn more

- [Documentation of Cornerstone3D](https://www.cornerstonejs.org)
- [OHIF](https://github.com/OHIF/Viewers), a complete viewer that is built on Cornerstone3D
