import type { Metadata, Viewport } from "next";
import { Bangers, Inter, JetBrains_Mono, Noto_Sans } from "next/font/google";
import { RiceApplier } from "@/os/RiceApplier";
import { profile } from "@/content/profile";
import "./globals.css";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  description: profile.summary,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  sameAs: [profile.links.github],
  knowsAbout: profile.skills,
};

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const noto = Noto_Sans({ variable: "--font-noto", subsets: ["latin"] });
const bangers = Bangers({ variable: "--font-bangers", weight: "400", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "TobaOS | Gilbert Gada Nathanael Purba",
  description:
    "Portfolio of Gilbert Gada Nathanael Purba, AI Engineer, as a Gruvbox-themed KDE Plasma desktop.",
  appleWebApp: { capable: true, title: "TobaOS", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#1d2021",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${noto.variable} ${bangers.variable} h-full antialiased`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        <RiceApplier>{children}</RiceApplier>
      </body>
    </html>
  );
}
