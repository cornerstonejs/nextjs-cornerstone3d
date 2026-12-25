/** @type {import('next').NextConfig} */
const nextConfig = {
  // Set BASE_PATH to serve the application under a sub path, such as /viewer.
  basePath: process.env.BASE_PATH,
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
