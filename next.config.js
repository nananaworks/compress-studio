/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // sharp ships native binaries — keep it out of the bundle.
  // pdf-lib is pure JS but heavy; excluding it from server bundling avoids
  // duplicate copies between server and edge runtimes.
  serverExternalPackages: ['sharp', 'pdf-lib'],
};

module.exports = nextConfig;
