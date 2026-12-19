import { NavigationLoader } from "@/components/login-loader";
import { MotionController } from "@/components/motion-controller";
import { EmotionRegistry } from "@/components/ui/emotion-registry";
import { Provider } from "@/components/ui/provider";
import type { Metadata } from "next";
import "./globals.css";
import "./reconstruction.css";
import "./nex-glass.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nex.veyro-group.com"),
  title: { default: "NEX API — Infinite Flight Data Network", template: "%s | NEX API" },
  description: "Build with Infinite Flight community data. Access community events and IFATC schedules through the NEX developer API.",
  keywords: ["Infinite Flight API", "Infinite Flight events API", "IFATC schedule API", "flight simulation developer API", "NEX API"],
  openGraph: {
    title: "NEX API — Infinite Flight Data Network",
    description: "One developer-first API for Infinite Flight community events and ATC schedules.",
    url: "https://nex.veyro-group.com",
    siteName: "NEX API",
    type: "website",
  },
  robots: { index: true, follow: true },
};

const themeBoot = `(() => {
  try {
    const saved = localStorage.getItem("veyro-theme");
    const dark = saved !== "light";
    document.documentElement.classList.add("js");
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch (_) {
    document.documentElement.dataset.theme = "light";
  }
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBoot }} /></head>
      <body>
        <EmotionRegistry>
          <Provider><NavigationLoader /><MotionController />{children}</Provider>
        </EmotionRegistry>
      </body>
    </html>
  );
}
