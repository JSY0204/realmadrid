import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import WelcomeCelebration from "@/components/WelcomeCelebration";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "레알 마드리드 1군 선수 데이터",
  description: "레알 마드리드 1군 선수단 시즌 스탯 대시보드",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <WelcomeCelebration />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs font-medium text-slate-500 transition-colors dark:border-[#003b75] dark:bg-[#001a35] dark:text-slate-400">
            made by Jung Sung Yoon
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
