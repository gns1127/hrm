import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Fraunces } from "next/font/google";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "HRM - 항체 동정 시스템",
  description: "환자 혈액과 시약의 반응을 기반으로 세부 혈액형(항체)을 동정하는 시스템",
};

// 하이드레이션 전에 테마를 적용하여 FOUC(화면 깜빡임) 방지
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('hrm_theme');
    var isDark = stored === 'dark' || (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased`}
      >
        <div className="grid min-h-screen" style={{ gridTemplateColumns: '260px 1fr' }}>
          <Sidebar />
          <div className="flex flex-col overflow-y-auto">
            <Topbar />
            <main className="flex-1">
              <div className="mx-auto max-w-[1200px] px-8 py-8 pb-16">
                {children}
              </div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
