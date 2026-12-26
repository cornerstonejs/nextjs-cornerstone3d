/** @type {import('next').NextConfig} */
const nextConfig = {
  // Set BASE_PATH to serve the application under a sub path, such as /viewer.
  basePath: process.env.BASE_PATH,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
}

export default nextConfig
