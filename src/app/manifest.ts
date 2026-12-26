import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DaGalera Eventos",
    short_name: "DaGalera",
    description: "Crie o evento, confirme presença e combine compras, tarefas e brincadeiras.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f2fc",
    theme_color: "#f7f2fc",
    lang: "pt-BR",
    icons: [
      {
        src: "/icone-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icone-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icone-mascara-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
