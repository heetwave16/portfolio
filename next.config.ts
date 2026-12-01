import type {NextConfig} from 'next';
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants';

export default function nextConfig(phase: string): NextConfig {
  return {
    // Isolate dev server artifacts from production builds so concurrent `next dev`
    // pre-warming cannot delete `.next/server/pages/_document.js` during `next build`.
    // Placed under `.next/cache/` so `next build`'s cleanDistDir preserves it and
    // existing `.gitignore` / ESLint `.next/` exclusions continue to cover it.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next/cache/dev' : '.next',
    reactStrictMode: true,
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
    // All imagery is served locally from /public.
    images: {
      remotePatterns: [],
    },
    output: 'standalone',
    transpilePackages: ['motion'],
    async redirects() {
      return [
        {
          source: '/projects/slate-vision',
          destination: '/projects/slate-vision-cli',
          permanent: true,
        },
      ];
    },
    webpack: (config, {dev}) => {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      if (dev && process.env.DISABLE_HMR === 'true') {
        config.watchOptions = {
          ignored: /.*/,
        };
      }
      return config;
    },
  };
}
