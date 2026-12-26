import { init as initCore } from "@cornerstonejs/core"
import { init as initDicomImageLoader } from "@cornerstonejs/dicom-image-loader"
import {
  init as initTools,
  addTool,
  BrushTool,
  LengthTool,
  PanTool,
  StackScrollTool,
  TrackballRotateTool,
  WindowLevelTool,
  ZoomTool,
} from "@cornerstonejs/tools"
import * as polySeg from "@cornerstonejs/polymorphic-segmentation"

let ready: Promise<void> | undefined

/** Sets up Cornerstone3D once for the whole application. */
export default function initCornerstone() {
  ready ??= setUp()
  return ready
}

async function setUp() {
  await initCore()
  initDicomImageLoader()
  initTools({ addons: { polySeg } })

  addTool(BrushTool)
  addTool(LengthTool)
  addTool(PanTool)
  addTool(StackScrollTool)
  addTool(TrackballRotateTool)
  addTool(WindowLevelTool)
  addTool(ZoomTool)
}
