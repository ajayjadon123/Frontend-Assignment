/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compiler: {
    styledComponents: true,
  },
  // Performance optimizations
  experimental: {
    // Optimize package imports (reduces bundle size)
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  // Turbopack configuration (stable in Next.js 16, enabled by default)
  // Set root directory to avoid lockfile warnings
  turbopack: {
    root: process.cwd(),
  },
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Compression
  compress: true,
  // Power by header removal for security
  poweredByHeader: false,
  // Note: swcMinify is deprecated in Next.js 16 (SWC minification is always enabled)
  // Note: Turbopack is now stable and enabled by default in Next.js 16
}

module.exports = nextConfig
