/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // These packages use Node built-ins / dynamic requires and must not be
    // bundled by the server compiler — let them resolve at runtime instead.
    serverComponentsExternalPackages: [
      "jsdom",
      "pdf-parse",
      "pdfkit",
      "mammoth",
      "@mozilla/readability",
    ],
  },
};

export default nextConfig;
