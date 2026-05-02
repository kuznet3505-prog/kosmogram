import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ModerationToastContainer } from "@/components/ModerationToast";
import { PWAInstall } from "@/components/PWAInstall";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kosmogram",
  description: "Мессенджер нового поколения",
  manifest: "/manifest.json",
  themeColor: "#00d4ff",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Kosmogram",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={inter.variable}>
      <body className="font-sans antialiased">
        {/*
         * Root shell: full-viewport deep space background
         * The star field and nebula gradients live here so every
         * page shares the same immersive backdrop.
         */}
        <div className="space-root">
          {/* Nebula layers (pure CSS, no JS) */}
          <div className="nebula nebula-1" aria-hidden="true" />
          <div className="nebula nebula-2" aria-hidden="true" />
          <div className="nebula nebula-3" aria-hidden="true" />

          {/* Floating moons — like Telegram stars but crescent-shaped */}
          <div aria-hidden="true" style={{
            position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0
          }}>
            {[
              { left:"8%",  size:14, dur:"22s", delay:"0s"   },
              { left:"18%", size:10, dur:"28s", delay:"4s"   },
              { left:"30%", size:18, dur:"19s", delay:"8s"   },
              { left:"42%", size:12, dur:"25s", delay:"2s"   },
              { left:"55%", size:16, dur:"31s", delay:"11s"  },
              { left:"67%", size:9,  dur:"21s", delay:"6s"   },
              { left:"76%", size:20, dur:"27s", delay:"15s"  },
              { left:"85%", size:11, dur:"23s", delay:"9s"   },
              { left:"92%", size:15, dur:"18s", delay:"3s"   },
              { left:"24%", size:8,  dur:"33s", delay:"17s"  },
              { left:"60%", size:13, dur:"24s", delay:"13s"  },
              { left:"48%", size:17, dur:"20s", delay:"7s"   },
            ].map((m, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: m.left,
                  bottom: "-60px",
                  width: m.size,
                  height: m.size,
                  animation: `moon-rise ${m.dur} linear ${m.delay} infinite`,
                }}
              >
                {/* SVG crescent moon */}
                <svg
                  viewBox="0 0 24 24"
                  width={m.size}
                  height={m.size}
                  fill="rgba(160,190,255,0.5)"
                  style={{ filter: "drop-shadow(0 0 3px rgba(140,170,255,0.6))" }}
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </div>
            ))}
          </div>

          {/* App shell: sidebar + main content */}
          <div className="app-shell">
            <Sidebar />

            <main className="app-main" id="main-content">
              {children}
            </main>
          </div>

          {/* Moderation toasts — rendered above everything */}
          <ModerationToastContainer />

          {/* PWA install prompt */}
          <PWAInstall />
        </div>
      </body>
    </html>
  );
}
