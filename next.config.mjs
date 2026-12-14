export default {
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  async headers() {
    return [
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
