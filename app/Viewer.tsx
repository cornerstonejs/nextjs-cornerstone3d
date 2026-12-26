"use client"

import { useEffect, useRef, useState } from "react"
import {
  displaySetRegistry,
  Enums,
  eventTarget,
  RenderingEngine,
  type PlanarViewport,
} from "@cornerstonejs/core"
import {
  Enums as ToolEnums,
  LengthTool,
  PanTool,
  StackScrollTool,
  ToolGroupManager,
  WindowLevelTool,
  ZoomTool,
} from "@cornerstonejs/tools"
import createImageIdsAndCacheMetaData, {
  chestCT,
} from "@/lib/createImageIdsAndCacheMetaData"
import initCornerstone from "@/lib/initCornerstone"

const { KeyboardBindings, MouseBindings } = ToolEnums

const renderingEngineId = "engine"
const toolGroupId = "tools"
const viewportId = "ct-sagittal"
const displaySetId = "ct"

export default function Viewer() {
  const elementRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const element = elementRef.current!
    const closed = new AbortController()
    let renderingEngine: RenderingEngine | undefined

    async function open() {
      await initCornerstone()
      const imageIds = await createImageIdsAndCacheMetaData(
        chestCT,
        closed.signal
      )

      if (closed.signal.aborted) return

      renderingEngine = new RenderingEngine(renderingEngineId)
      renderingEngine.enableElement({
        viewportId,
        element,
        type: Enums.ViewportType.PLANAR,
      })
      addTools()

      // Register the images once. A viewport shows them by their id, and makes
      // and loads the volume that the sagittal plane needs.
      displaySetRegistry.add(displaySetId, { imageIds })
      await renderingEngine
        .getViewport<PlanarViewport>(viewportId)
        .setDisplaySets({
          displaySetId,
          options: { orientation: Enums.OrientationAxis.SAGITTAL },
        })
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
    resizeObserver.observe(element)

    return () => {
      closed.abort()
      resizeObserver.disconnect()
      eventTarget.removeEventListener(
        Enums.Events.IMAGE_LOAD_FAILED,
        onImageFailed
      )
      ToolGroupManager.destroyToolGroup(toolGroupId)
      renderingEngine?.destroy()
      displaySetRegistry.remove(displaySetId)
    }
  }, [])

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div
        ref={elementRef}
        className="h-[512px] w-full bg-black"
        // The right mouse button zooms.
        onContextMenu={(event) => event.preventDefault()}
      />
    </>
  )
}

function addTools() {
  const toolGroup = ToolGroupManager.createToolGroup(toolGroupId)!

  toolGroup.addTool(WindowLevelTool.toolName)
  toolGroup.addTool(LengthTool.toolName)
  toolGroup.addTool(PanTool.toolName)
  toolGroup.addTool(ZoomTool.toolName)
  toolGroup.addTool(StackScrollTool.toolName)

  toolGroup.setToolActive(WindowLevelTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Primary }],
  })
  toolGroup.setToolActive(LengthTool.toolName, {
    bindings: [
      {
        mouseButton: MouseBindings.Primary,
        modifierKey: KeyboardBindings.Shift,
      },
    ],
  })
  toolGroup.setToolActive(PanTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Auxiliary }],
  })
  toolGroup.setToolActive(ZoomTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Secondary }],
  })
  toolGroup.setToolActive(StackScrollTool.toolName, {
    bindings: [{ mouseButton: MouseBindings.Wheel }],
  })

  toolGroup.addViewport(viewportId, renderingEngineId)
}
