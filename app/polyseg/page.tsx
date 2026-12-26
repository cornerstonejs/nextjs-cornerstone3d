import Viewer from "./Viewer"

export default function Page() {
  return (
    <>
      <h1 className="text-xl font-semibold">Labelmap to surface</h1>
      <p>
        Left drag in a slice: paint. Shift and left drag: erase. Wheel: scroll.
        Right drag: zoom. Left drag in 3D: rotate.
      </p>
      <Viewer />
    </>
  )
}
