"use client"

import { useEffect, useRef, useState } from "react"
import {
  RenderingEngine,
  Enums,
  CONSTANTS,
  cache,
  type PlanarViewport,
  type VolumeViewport3D,
  volumeLoader,
} from "@cornerstonejs/core"
import {
  init as csToolsInit,
  addTool,
  BrushTool,
  ToolGroupManager,
  segmentation,
  unload,
  Enums as csToolsEnums,
} from "@cornerstonejs/tools"
import * as polySeg from "@cornerstonejs/polymorphic-segmentation"
import loadCT, { ctDisplayArea } from "../../lib/loadCT"

const { ViewportType } = Enums
const { MouseBindings } = csToolsEnums

const toolGroupId = "ToolGroup_MPR"
const axialId = "CT_AXIAL"
const sagittalId = "CT_SAGITTAL"
const surfaceId = "CT_3D"
const segmentationId = "Segmentation_1"

function App() {
  const axialRef = useRef<HTMLDivElement>(null)
  const sagittalRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const [surfaceViewport, setSurfaceViewport] =
    useState<VolumeViewport3D | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let disposed = false
    let renderingEngine: RenderingEngine

    const setup = async () => {
      const displaySetId = await loadCT()
      if (disposed) return

      csToolsInit({ addons: { polySeg } })
      renderingEngine = new RenderingEngine("myRenderingEngine")
      renderingEngine.setViewports([
        {
          viewportId: axialId,
          type: ViewportType.PLANAR,
          element: axialRef.current,
          defaultOptions: {
            orientation: Enums.OrientationAxis.AXIAL,
            displayArea: ctDisplayArea,
          },
        },
        {
          viewportId: sagittalId,
          type: ViewportType.PLANAR,
          element: sagittalRef.current,
          defaultOptions: {
            orientation: Enums.OrientationAxis.SAGITTAL,
            displayArea: ctDisplayArea,
          },
        },
        {
          viewportId: surfaceId,
          type: ViewportType.VOLUME_3D,
          element: surfaceRef.current,
          defaultOptions: {
            background: CONSTANTS.BACKGROUND_COLORS.slicer3D,
          },
        },
      ])

      const axial = renderingEngine.getViewport<PlanarViewport>(axialId)
      const sagittal = renderingEngine.getViewport<PlanarViewport>(sagittalId)
      const surface = renderingEngine.getViewport<VolumeViewport3D>(surfaceId)

      // Leave the 3D pane empty so its camera fits the first surface.
      await Promise.all([
        axial.setDisplaySets({ displaySetId }),
        sagittal.setDisplaySets({ displaySetId }),
      ])
      if (disposed) return

      // The two planar viewports display and edit the same labelmap.
      const volumeId = axial.getVolumeId()
      if (!volumeId) throw new Error("The CT volume is unavailable")
      volumeLoader.createAndCacheDerivedLabelmapVolume(volumeId, {
        volumeId: segmentationId,
      })
      const added = segmentation.addSegmentations([
        {
          segmentationId,
          representation: {
            type: csToolsEnums.SegmentationRepresentations.Labelmap,
            data: { volumeId: segmentationId },
          },
        },
      ])
      if (!added) throw new Error("Unable to register the labelmap")

      addTool(BrushTool)
      const toolGroup = ToolGroupManager.createToolGroup(toolGroupId)
      toolGroup.addToolInstance("SphereBrush", BrushTool.toolName, {
        activeStrategy: "FILL_INSIDE_SPHERE",
      })
      toolGroup.addToolInstance("EraserBrush", BrushTool.toolName, {
        activeStrategy: "ERASE_INSIDE_SPHERE",
      })
      toolGroup.addViewport(axialId, renderingEngine.id)
      toolGroup.addViewport(sagittalId, renderingEngine.id)
      toolGroup.setToolActive("SphereBrush", {
        bindings: [{ mouseButton: MouseBindings.Primary }],
      })
      setSurfaceViewport(surface)
    }

    setup().catch((error) => {
      if (!disposed) setError(error.message)
    })

    return () => {
      disposed = true
      if (!renderingEngine) return
      ToolGroupManager.destroyToolGroup(toolGroupId)
      renderingEngine.destroy()
      unload({ segmentationId })
      if (cache.getVolume(segmentationId)) {
        cache.removeVolumeLoadObject(segmentationId)
      }
    }
  }, [])

  if (error) return <p role="alert">{error}</p>

  return (
    <div>
      <button
        disabled={!surfaceViewport}
        onClick={() => {
          segmentation
            .get(segmentationId)
            .display.forViewport(surfaceViewport)
            .setRepresentation("Surface")
        }}
      >
        Convert to 3D
      </button>
      <div className="flex flex-row">
        <div
          ref={axialRef}
          style={{
            width: "512px",
            height: "512px",
            backgroundColor: "#000",
          }}
        ></div>
        <div
          ref={sagittalRef}
          style={{
            width: "512px",
            height: "512px",
            backgroundColor: "#000",
          }}
        ></div>
        <div
          ref={surfaceRef}
          style={{
            width: "512px",
            height: "512px",
            backgroundColor: "#000",
          }}
        ></div>
      </div>
    </div>
  )
}

export default App
