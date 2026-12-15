import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The laptop page was tested at /home before becoming the home page.
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      // /projets was the projects panel's URL for a day.
      { source: "/projets", destination: "/projects", permanent: false },
    ];
  },
};

export default nextConfig;
