import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  env: {
    // geo-tz reads this at runtime to locate its timezone boundary data.
    // Turbopack remaps __dirname to /ROOT, so we pin the absolute path here.
    GEO_TZ_DATA_PATH: path.join(process.cwd(), 'node_modules', 'geo-tz', 'data'),
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'apod.nasa.gov' },
      { protocol: 'https', hostname: 'epic.gsfc.nasa.gov' },
      { protocol: 'https', hostname: '**.nasa.gov' },
    ],
    unoptimized: true,
  },
  transpilePackages: ['three'],
  turbopack: {},
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
}

export default nextConfig
