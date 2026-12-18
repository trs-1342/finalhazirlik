import type { NextConfig } from "next";

// Sunucu yok: `next build` her şeyi `out/` klasörüne statik HTML/JS olarak çıkarır.
// Vercel, Netlify, GitHub Pages gibi herhangi bir statik barındırmada çalışır.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
