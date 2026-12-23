import type { Metadata, Viewport } from "next";
import { getPublicSettings, getPublicTheme } from "@/lib/content";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#e7e4dd",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return {
    title: settings.siteName,
    description: settings.valueProp,
    metadataBase: new URL(settings.canonicalUrl || "https://prashantdeuja.com.np"),
    icons: { icon: settings.faviconUrl || "/favicon.svg" },
    openGraph: {
      type: "website",
      title: settings.siteName,
      description: settings.valueProp,
      url: settings.canonicalUrl,
      images: [{ url: settings.defaultOgImageUrl || "/og-image.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.siteName,
      description: settings.valueProp,
      images: [settings.defaultOgImageUrl || "/og-image.png"],
    },
  };
}

function buildFontHref(display: string, sans: string): string {
  const fams = Array.from(new Set([display, sans])).map(
    (name) => `family=${encodeURIComponent(name)}:wght@400;500;600;700;800;900`
  );
  return `https://fonts.googleapis.com/css2?${fams.join("&")}&display=swap`;
}

function buildThemeCssVars(theme: Awaited<ReturnType<typeof getPublicTheme>>): string {
  const entries: string[] = [];
  for (const [k, v] of Object.entries(theme.colorsJson ?? {})) {
    if (/^--[a-z0-9-]+$/i.test(k) && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) {
      entries.push(`${k}: ${v};`);
    }
  }
  for (const [k, v] of Object.entries(theme.spacingJson ?? {})) {
    if (/^--[a-z0-9-]+$/i.test(k) && /^[\d.]+(px|rem|em)$/i.test(v)) {
      entries.push(`${k}: ${v};`);
    }
  }
  for (const [k, v] of Object.entries(theme.radiiJson ?? {})) {
    if (/^--[a-z0-9-]+$/i.test(k) && /^[\d.]+(px|rem|em|%)$/i.test(v)) {
      entries.push(`${k}: ${v};`);
    }
  }
  for (const [k, v] of Object.entries(theme.shadowsJson ?? {})) {
    if (/^--[a-z0-9-]+$/i.test(k) && !/[;<>{}]/.test(v)) {
      entries.push(`${k}: ${v};`);
    }
  }
  if (theme.fontsJson?.display) {
    entries.push(`--font-display: "${theme.fontsJson.display}", system-ui, sans-serif;`);
  }
  if (theme.fontsJson?.sans) {
    entries.push(`--font-sans: "${theme.fontsJson.sans}", system-ui, sans-serif;`);
  }
  if (/^\d{3,4}px$/.test(theme.containerMax)) {
    entries.push(`--container-max: ${theme.containerMax};`);
  }
  return `html:not([data-theme="dark"]) { ${entries.join(" ")} }`;
}

const themeBootScript = `(function(){try{var t=localStorage.getItem("pd-theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t);}else if(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches){document.documentElement.setAttribute("data-theme","dark");}else{document.documentElement.setAttribute("data-theme","light");}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, theme] = await Promise.all([
    getPublicSettings(),
    getPublicTheme(),
  ]);

  const fontHref = buildFontHref(
    theme.fontsJson?.display || "Archivo",
    theme.fontsJson?.sans || "Plus Jakarta Sans"
  );
  const themeVarsCss = buildThemeCssVars(theme);

  return (
    <html lang={settings.language || "en"} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={fontHref} rel="stylesheet" />
        <style id="theme-tokens-css" dangerouslySetInnerHTML={{ __html: themeVarsCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
