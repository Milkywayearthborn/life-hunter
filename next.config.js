/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: '/life-hunter',
  assetPrefix: '/life-hunter',
}

module.exports = nextConfig