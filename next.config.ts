import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["unpdf", "mammoth", "@react-pdf/renderer", "docx"],
};

export default nextConfig;
