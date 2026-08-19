import type { NextConfig } from 'next'

const config: NextConfig = {
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: require('path').resolve(__dirname),
  },
}
export default config
