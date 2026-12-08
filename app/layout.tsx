import type { Metadata } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono, Noto_Sans_SC } from "next/font/google";
import { siteConfig } from "@/config/site";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import "@/styles/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-site-chinese",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-source",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-Hans"
      dir="ltr"
      className={`${inter.variable} ${notoSansSC.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background-full font-sans text-text-primary">
        <Script id="boardui-theme" strategy="beforeInteractive">
          {`(function(){try{var saved=localStorage.getItem("boardui:theme");var dark=saved==="dark"||(!saved&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark)}catch(e){document.documentElement.classList.remove("dark")}})();`}
        </Script>
        <Script id="boardui-accent" strategy="beforeInteractive">
          {`(function(){try{var raw=localStorage.getItem("boardui:accent");if(!raw)return;var parsed=JSON.parse(raw);var ramp=parsed&&parsed.ramp;if(!ramp)return;var root=document.documentElement;var stops=[50,100,200,300,400,500,600,700,800,900,950];for(var i=0;i<stops.length;i++){var k=stops[i];if(ramp[k])root.style.setProperty("--color-accent-"+k,ramp[k]);}root.setAttribute("data-accent","");}catch(e){}})();`}
        </Script>
        <DirectionProvider locale="zh-Hans">{children}</DirectionProvider>
      </body>
    </html>
  );
}
