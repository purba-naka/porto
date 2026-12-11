import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TobaOS | Gilbert Purba",
    short_name: "TobaOS",
    description: "Portfolio of Gilbert Gada Nathanael Purba, AI Engineer.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1d2021",
    theme_color: "#1d2021",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
