/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Las fotos vienen de cualquier medio: se sirven desde su origen para que
    // el optimizador de Next no actúe como proxy de imágenes abierto.
    unoptimized: true,
  },
};

module.exports = nextConfig;
