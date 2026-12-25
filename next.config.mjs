/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    resolveAlias: {
      // The image decoders name the Node module "fs" in code that a browser
      // never runs.
      fs: { browser: false },
    },
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
      // PolySeg imports the address of its WebAssembly file and loads the file
      // itself. Without this rule Turbopack loads it as a module.
      "ICRPolySeg.wasm": { type: "asset" },
    },
  },
}

export default nextConfig
