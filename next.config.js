/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The data files in /data are read at request time via the filesystem,
  // so we keep the app server-rendered rather than statically exported.
};

module.exports = nextConfig;
