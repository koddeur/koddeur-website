import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The laptop page was tested at /home before becoming the home page.
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      // The projects page became the laptop's left panel at /projets.
      { source: "/projects", destination: "/projets", permanent: false },
    ];
  },
};

export default nextConfig;
