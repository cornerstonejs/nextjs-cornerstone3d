import {
  displaySetRegistry,
  init as csRenderInit,
  type Types,
} from "@cornerstonejs/core"
import { init as dicomImageLoaderInit } from "@cornerstonejs/dicom-image-loader"
import createImageIdsAndCacheMetaData from "./createImageIdsAndCacheMetaData"

// Keep the original margin around the CT in both planes.
export const ctDisplayArea: Types.DisplayArea = { imageArea: [1.1, 1.1] }

let ctDisplaySet: Promise<string> | undefined

// Both pages use the same series. Share the registration across React remounts.
export default function loadCT() {
  ctDisplaySet ??= registerCT().catch((error) => {
    ctDisplaySet = undefined
    throw error
  })
  return ctDisplaySet
}

async function registerCT() {
  csRenderInit()
  dicomImageLoaderInit({ maxWebWorkers: 1 })

  const imageIds = await createImageIdsAndCacheMetaData({
    StudyInstanceUID:
      "1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463",
    SeriesInstanceUID:
      "1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561",
    wadoRsRoot: "https://d14fa38qiwhyfd.cloudfront.net/dicomweb",
  })

  const displaySetId = "ct"
  displaySetRegistry.add(displaySetId, { imageIds })
  return displaySetId
}
