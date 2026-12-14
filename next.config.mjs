export default {
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    return [{ source: "/studio", destination: "/studio-assets/index.html" }];
  },
  async headers() {
    return [
      {
        source: "/studio",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/Toshin-Bin-Azad-CV.pdf",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, noarchive, nosnippet" },
          {
            key: "Content-Disposition",
            value: 'attachment; filename="Toshin-Bin-Azad-CV.pdf"',
          },
        ],
      },
    ];
  },
};
