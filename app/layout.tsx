import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Link from "next/link"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Cornerstone3D with Next.js",
  description: "Medical images in a Next.js application",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="flex gap-4 p-4 underline">
          <Link href="/">Viewport</Link>
          <Link href="/polyseg">PolySeg</Link>
        </nav>
        <main className="flex flex-col gap-2 px-4">{children}</main>
      </body>
    </html>
  )
}
