# Cornerstone3D with Next.js

A small [Next.js](https://nextjs.org) project (App Router, TypeScript, Tailwind CSS) that shows medical images with
[Cornerstone3D](https://github.com/cornerstonejs/cornerstone3D).

| Package       | Version       |
| ------------- | ------------- |
| Next.js       | 16            |
| React         | 19            |
| Cornerstone3D | 6.0.0-beta.38 |

## Getting started

You need npm and Node.js 20.19, 22.13, 24 or newer.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Both pages load the same CT series from a public DICOMweb server.

1. `/` shows a sagittal view of the CT volume.
2. `/polyseg` shows axial and sagittal views. Paint with the left mouse button in either view, then press
   **Convert to 3D** to see the surface in the third viewport. Further strokes update the surface.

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
- **Turbopack settings.** The browser alias for `fs` in `next.config.mjs` handles Node.js references in the image
  decoders. PolySeg loads its WebAssembly file by URL without a custom loader.

## Cornerstone3D

`lib/loadCT.ts` initializes the DICOM image loader and registers the series once as a display set. Both pages
mount this display set with `setDisplaySets`. The planar viewport orientation selects the reconstruction plane.

`app/polyseg/Viewer.tsx` registers the `@cornerstonejs/polymorphic-segmentation` add-on with Cornerstone tools.
The two planar views share one editable labelmap. The button sets the representation to `Surface` only in the
3D viewport, so that viewport frames the painted region.

Note that building an entire viewer is often much more complicated. You might want to explore the
[OHIF project](https://github.com/OHIF/Viewers/) for a comprehensive solution.
