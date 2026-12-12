const API_URL = process.env.API_URL || 'http://localhost:4000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,

  // Lets the dev server accept requests forwarded by GitHub Codespaces.
  allowedDevOrigins: ['127.0.0.1', '*.app.github.dev'],

  // Uploads (book PDFs, sermon audio) pass through the /api proxy below.
  // Next.js cuts proxied request bodies at 10 MB by default; match the API's MAX_UPLOAD_MB (300).
  experimental: {
    middlewareClientMaxBodySize: '300mb',
  },

  // The site and the API look like one address to the browser.
  // This lets the PDF reader show files from the API without cross-site blocking.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_URL}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API_URL}/uploads/:path*` },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
