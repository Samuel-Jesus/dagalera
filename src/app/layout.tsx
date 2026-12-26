import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { config } from "@fortawesome/fontawesome-svg-core";
import { Nunito } from "next/font/google";
import { ProvedorIdioma } from "@/componentes/provedor-idioma";
import { RegistroPwa } from "@/componentes/registro-pwa";
import { CHAVE_IDIOMA, idiomaDe } from "@/lib/idioma";
import { textosDe } from "@/lib/textos";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";

config.autoAddCss = false;

const fonte = Nunito({
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--fonte-corpo",
});

async function idiomaDoServidor() {
  const jar = await cookies();
  return idiomaDe(jar.get(CHAVE_IDIOMA)?.value);
}

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await idiomaDoServidor();
  const textos = textosDe(idioma);
  return {
    title: textos.marca,
    description: textos.descricaoApp,
    appleWebApp: {
      capable: true,
      title: textos.marca,
      statusBarStyle: "default",
    },
    other: {
      "apple-mobile-web-app-capable": "yes",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f7f2fc",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const idioma = await idiomaDoServidor();
  return (
    <html lang={idioma === "en" ? "en" : "pt-BR"} className={fonte.variable}>
      <body>
        <RegistroPwa />
        <ProvedorIdioma idiomaInicial={idioma}>{children}</ProvedorIdioma>
      </body>
    </html>
  );
}
