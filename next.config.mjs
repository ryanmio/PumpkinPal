/** @type {import('next').NextConfig} */
const nextConfig = {
  // The app does not use next/image. Disabling the built-in optimizer removes
  // the /_next/image endpoint and its class of advisories (sharp RCE, DoS).
  images: { unoptimized: true },
};

export default nextConfig;
