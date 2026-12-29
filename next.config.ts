import { networkInterfaces } from 'node:os'
import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

// Inline scripts are allowed because pages are static: a nonce would force
// every page to render per request. Question images may come from any https host.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

// Lets `pnpm dev` work at this computer's network address, not only localhost.
const ownAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === 'IPv4' && !address.internal)
  .map((address) => address.address)

const nextConfig: NextConfig = {
  allowedDevOrigins: ownAddresses,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Pages hold no data from the server, so one that is loaded early stays good for a day.
    // The default is 5 minutes, after which opening a board waits for the server again.
    staleTimes: { static: 24 * 60 * 60 },
  },
  // The build would otherwise carry a copy of the private boards, answers included.
  outputFileTracingExcludes: { '/*': ['./seeds/**/*'] },
  poweredByHeader: false,
  // It covers a team's score while hosting a game from `pnpm dev`. Errors still show.
  devIndicators: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
}

export default nextConfig
