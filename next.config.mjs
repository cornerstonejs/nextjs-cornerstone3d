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
    },
  },
}

export default nextConfig
