# Cornerstone3D with Next.js

A small [Next.js](https://nextjs.org) project (App Router, TypeScript, Tailwind CSS) that shows medical images with
[Cornerstone3D](https://github.com/cornerstonejs/cornerstone3D).

| Package       | Version |
| ------------- | ------- |
| Next.js       | 16      |
| React         | 19      |
| Cornerstone3D | 2.19    |

## Getting started

You need npm and Node.js 20.19, 22.13, 24 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. There are two pages:

1. `/` shows a CT volume in a sagittal viewport.
2. `/polyseg` shows the CT in an axial and a sagittal viewport. Paint with the left mouse button, then press
   **Convert to 3D** to turn the labelmap into a surface.

## Scripts

| Command             | What it does                |
| ------------------- | --------------------------- |
| `npm run dev`       | Development server          |
| `npm run build`     | Production build            |
| `npm start`         | Serves the production build |
| `npm run lint`      | ESLint                      |
| `npm run typecheck` | TypeScript                  |

## What is special for Next.js

- **No server rendering for the viewers.** Cornerstone3D uses browser APIs as soon as it is imported. Each `page.tsx`
  loads its `Viewer.tsx` with `next/dynamic` and `ssr: false`.
- **Turbopack settings.** Two entries in `next.config.mjs`, one for the image decoders and one for the WebAssembly file
  of PolySeg. The comments there say why.

## Lib

The `lib` folder reads the metadata of a series from a DICOMweb server and registers it with Cornerstone3D.

Note that building an entire viewer is often much more complicated. You might want to explore the
[OHIF project](https://github.com/OHIF/Viewers/) for a comprehensive solution.
