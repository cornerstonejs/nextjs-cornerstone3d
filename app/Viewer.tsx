"use client"

import { useEffect, useRef, useState } from "react"
import { RenderingEngine, Enums, type PlanarViewport } from "@cornerstonejs/core"
import loadCT, { ctDisplayArea } from "../lib/loadCT"

function App() {
  const elementRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let disposed = false
    let renderingEngine: RenderingEngine

    const setup = async () => {
      const displaySetId = await loadCT()
      if (disposed) return

      renderingEngine = new RenderingEngine("myRenderingEngine")
      const viewportId = "CT"
      renderingEngine.enableElement({
        viewportId,
        type: Enums.ViewportType.PLANAR,
        element: elementRef.current,
        defaultOptions: {
          orientation: Enums.OrientationAxis.SAGITTAL,
          displayArea: ctDisplayArea,
        },
      })

      const viewport = renderingEngine.getViewport<PlanarViewport>(viewportId)
      await viewport.setDisplaySets({ displaySetId })
    }

    setup().catch((error) => {
      if (!disposed) setError(error.message)
    })

    return () => {
      disposed = true
      renderingEngine?.destroy()
    }
  }, [])

  if (error) return <p role="alert">{error}</p>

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
