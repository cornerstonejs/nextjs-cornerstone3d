"use client"

import { useEffect, useRef, useState } from "react"
import {
  cache,
  CONSTANTS,
  displaySetRegistry,
  Enums,
  eventTarget,
  getRenderingEngine,
  RenderingEngine,
  volumeLoader,
  type PlanarViewport,
} from "@cornerstonejs/core"
import {
  BrushTool,
  Enums as ToolEnums,
  segmentation,
  StackScrollTool,
  ToolGroupManager,
  TrackballRotateTool,
  unload,
  ZoomTool,
} from "@cornerstonejs/tools"
import createImageIdsAndCacheMetaData, {
  chestCT,
} from "@/lib/createImageIdsAndCacheMetaData"
import initCornerstone from "@/lib/initCornerstone"

const { KeyboardBindings, MouseBindings } = ToolEnums

const renderingEngineId = "engine"
const sliceToolGroupId = "slice-tools"
const surfaceToolGroupId = "surface-tools"
const axialId = "ct-axial"
const sagittalId = "ct-sagittal"
const surfaceId = "surface"
const displaySetId = "ct"
const volumeId = "ct-volume"
const segmentationId = "painting"

export default function Viewer() {
  const axialRef = useRef<HTMLDivElement>(null)
  const sagittalRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const axial = axialRef.current!
    const sagittal = sagittalRef.current!
    const surface = surfaceRef.current!
    const closed = new AbortController()
    let renderingEngine: RenderingEngine | undefined

    async function open() {
      await initCornerstone()
      const imageIds = await createImageIdsAndCacheMetaData(
        chestCT,
        closed.signal
      )
      const volume = await volumeLoader.createAndCacheVolume(volumeId, {
        imageIds,
      })

      if (closed.signal.aborted) return

      renderingEngine = new RenderingEngine(renderingEngineId)
      renderingEngine.setViewports([
        {
          viewportId: axialId,
          element: axial,
          type: Enums.ViewportType.PLANAR,
          defaultOptions: { orientation: Enums.OrientationAxis.AXIAL },
        },
        {
          viewportId: sagittalId,
          element: sagittal,
          type: Enums.ViewportType.PLANAR,
          defaultOptions: { orientation: Enums.OrientationAxis.SAGITTAL },
        },
        {
          viewportId: surfaceId,
          element: surface,
          type: Enums.ViewportType.VOLUME_3D,
          defaultOptions: { background: CONSTANTS.BACKGROUND_COLORS.slicer3D },
        },
      ])
      addTools()

      // An empty labelmap on the grid of the CT. Every viewport that shows the
      // CT draws it, and the brush paints in it.
      volumeLoader.createAndCacheDerivedLabelmapVolume(volumeId, {
        volumeId: segmentationId,
      })
      segmentation.addSegmentations([
        {
          segmentationId,
          representation: {
            type: ToolEnums.SegmentationRepresentations.Labelmap,
            data: { volumeId: segmentationId },
          },
        },
      ])

      volume.load()
      displaySetRegistry.add(displaySetId, { imageIds, volumeId })
      await Promise.all(
        [axialId, sagittalId].map((viewportId) =>
          renderingEngine!
            .getViewport<PlanarViewport>(viewportId)
            .setDisplaySets({ displaySetId })
        )
      )

      if (!closed.signal.aborted) setReady(true)
    }

    open().catch((reason: Error) => {
      // Leaving the page stops the load, which is no error.
      if (!closed.signal.aborted) {
        setError(`Could not show the series: ${reason.message}`)
      }
    })

    const onImageFailed = () => setError("Some images could not be loaded.")
    eventTarget.addEventListener(Enums.Events.IMAGE_LOAD_FAILED, onImageFailed)

    const resizeObserver = new ResizeObserver(() => renderingEngine?.resize())
    resizeObserver.observe(axial)

    return () => {
      closed.abort()
      resizeObserver.disconnect()
      eventTarget.removeEventListener(
        Enums.Events.IMAGE_LOAD_FAILED,
        onImageFailed
      )
      ToolGroupManager.destroyToolGroup(sliceToolGroupId)
      ToolGroupManager.destroyToolGroup(surfaceToolGroupId)
      renderingEngine?.destroy()
      displaySetRegistry.remove(displaySetId)

      // The CT stays in the cache for the next visit. The painting does not.
      if (unload({ segmentationId })) {
        cache.removeVolumeLoadObject(segmentationId)
      }
    }
  }, [])

  function convertTo3D() {
    const viewport = getRenderingEngine(renderingEngineId)!.getViewport(surfaceId)

    // PolySeg makes the surface, and makes it again after each stroke.
    segmentation
      .get(segmentationId)!
      .display.forViewport(viewport)
      .setRepresentation("Surface")
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <button
        className="self-start rounded border px-3 py-1 disabled:opacity-50"
        disabled={!ready}
        onClick={convertTo3D}
      >
        Convert to 3D
      </button>
      <div
        className="grid gap-1 md:grid-cols-3"
        // The right mouse button zooms.
        onContextMenu={(event) => event.preventDefault()}
      >
        <div ref={axialRef} className="h-[512px] bg-black" />
        <div ref={sagittalRef} className="h-[512px] bg-black" />
        <div ref={surfaceRef} className="h-[512px] bg-black" />
      </div>
    </>
  )
}

function addTools() {
  const slices = ToolGroupManager.createToolGroup(sliceToolGroupId)!

  slices.addToolInstance("Paint", BrushTool.toolName, {
    activeStrategy: "FILL_INSIDE_SPHERE",
  })
  slices.addToolInstance("Erase", BrushTool.toolName, {
    activeStrategy: "ERASE_INSIDE_SPHERE",
  })
  slices.addTool(StackScrollTool.toolName)
  slices.addTool(ZoomTool.toolName)

  slices.setToolActive("Paint", {
    bindings: [{ mouseButton: MouseBindings.Primary }],
  })
  slices.setToolActive("Erase", {
    bindings: [
      {
        mouseButton: MouseBindings.Primary,
        modifierKey: KeyboardBindings.Shift,
      },
    ],
  })
  slices.setToolActive(StackScrollTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Wheel }],
  })
  slices.setToolActive(ZoomTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Secondary }],
  })

  slices.addViewport(axialId, renderingEngineId)
  slices.addViewport(sagittalId, renderingEngineId)

  const surface = ToolGroupManager.createToolGroup(surfaceToolGroupId)!

  surface.addTool(TrackballRotateTool.toolName)
  surface.addTool(ZoomTool.toolName)
  surface.setToolActive(TrackballRotateTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Primary }],
  })
  surface.setToolActive(ZoomTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Secondary }],
  })
  surface.addViewport(surfaceId, renderingEngineId)
}
