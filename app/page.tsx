"use client"

import { useEffect, useRef } from "react"
import type { Types } from "@cornerstonejs/core"

function App() {
  const elementRef = useRef<HTMLDivElement>(null)
  const running = useRef(false)

  useEffect(() => {
    const setup = async () => {
      if (running.current) {
        return
      }
      running.current = true

      // Dynamically import all Cornerstone modules to avoid SSR issues
      const [
        { RenderingEngine, Enums, init: csRenderInit },
        { init: csToolsInit },
        dicomImageLoader,
      ] = await Promise.all([
        import("@cornerstonejs/core"),
        import("@cornerstonejs/tools"),
        import("@cornerstonejs/dicom-image-loader"),
      ])

      await csRenderInit()
      await csToolsInit()
      dicomImageLoader.init({ maxWebWorkers: navigator.hardwareConcurrency || 4 })

      // ===== EXAMPLE 1: Local DICOM file =====
      // Use local DICOM file from public folder (fast, no network latency)
      const imageId = "wadouri:/dicom-examples/CT0012.fragmented_no_bot_jpeg_baseline.51.dcm"

      // ===== EXAMPLE 2: Remote DICOM server (WADO-RS) =====
      // Uncomment the code below to fetch from a remote DICOM web server
      // Note: This requires more setup and loads a full volume (slower)
      /*
      const { default: createImageIdsAndCacheMetaData } = await import("../lib/createImageIdsAndCacheMetaData")
      const { volumeLoader } = await import("@cornerstonejs/core")
      
      const imageIds = await createImageIdsAndCacheMetaData({
        StudyInstanceUID:
          "1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463",
        SeriesInstanceUID:
          "1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561",
        wadoRsRoot: "https://d14fa38qiwhyfd.cloudfront.net/dicomweb",
      })

      const volumeId = "streamingImageVolume"
      const volume = await volumeLoader.createAndCacheVolume(volumeId, {
        imageIds,
      })

      const viewportInput = {
        viewportId: "CT_VOLUME",
        type: Enums.ViewportType.ORTHOGRAPHIC,
        element: elementRef.current,
        defaultOptions: {
          orientation: Enums.OrientationAxis.SAGITTAL,
        },
      }

      renderingEngine.enableElement(viewportInput)
      const viewport = renderingEngine.getViewport("CT_VOLUME") as Types.IVolumeViewport
      
      volume.load()
      viewport.setVolumes([{ volumeId }])
      viewport.render()
      return
      */

      // Instantiate a rendering engine
      const renderingEngineId = "myRenderingEngine"
      const renderingEngine = new RenderingEngine(renderingEngineId)
      const viewportId = "CT_STACK"

      const viewportInput = {
        viewportId,
        type: Enums.ViewportType.STACK,
        element: elementRef.current,
      }

      renderingEngine.enableElement(viewportInput)

      // Get the stack viewport that was created
      const viewport = renderingEngine.getViewport(viewportId) as Types.IStackViewport

      // Set the stack of images on the viewport
      await viewport.setStack([imageId])

      // Render the image
      viewport.render()
    }

    setup()
  }, [])

  return (
    <div
      ref={elementRef}
      style={{
        width: "512px",
        height: "512px",
        backgroundColor: "#000",
      }}
    ></div>
  )
}

export default App
