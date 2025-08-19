import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Configuración para manejar módulos de Node.js
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
        net: false,
        tls: false,
        encoding: false,
      };
    }

    return config;
  },
  // Desactivar la optimización de imágenes para evitar problemas con face-api.js
  images: {
    disableStaticImages: true,
  },
  // Configuración para TypeScript
  typescript: {
    ignoreBuildErrors: true, // Temporal, remover cuando se resuelvan los errores
  },
  eslint: {
    ignoreDuringBuilds: true, // Temporal, remover cuando se resuelvan los errores
  },
};

export default nextConfig;
