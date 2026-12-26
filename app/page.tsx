import Viewer from "./Viewer"

export default function Page() {
  return (
    <>
      <h1 className="text-xl font-semibold">Sagittal plane of a CT</h1>
      <p>
        Wheel: scroll. Left drag: window level. Shift and left drag: length.
        Middle drag: pan. Right drag: zoom.
      </p>
      <Viewer />
    </>
  )
}
