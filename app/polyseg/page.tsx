"use client"

import dynamic from "next/dynamic"

// Cornerstone3D uses browser APIs as soon as it is imported, so the viewer is
// kept out of the server render. `ssr: false` needs a client component.
const Viewer = dynamic(() => import("./Viewer"), { ssr: false })

export default function Page() {
  return <Viewer />
}
