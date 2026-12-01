/** @type {import('next').NextConfig} */
const ancien = [
  "/fr", "/en", "/fr/:chemin*", "/en/:chemin*",
  "/a-propos", "/services", "/contact",
  "/mentions-legales", "/politique-confidentialite",
];

const nextConfig = {
  outputFileTracingRoot: import.meta.dirname,
  poweredByHeader: false,
  async redirects() {
    return ancien.map((source) => ({ source, destination: "/", permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
