import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TopBar } from "@/components/top-bar";
import { SourceViewerProvider } from "@/components/source-viewer";
import { AppStateProvider } from "@/lib/app-state";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cubby",
  description: "An agent that remembers",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="atmosphere min-h-full flex flex-col">
        <AppStateProvider>
          <SourceViewerProvider>
          <TopBar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 pt-10">{children}</main>
          </SourceViewerProvider>
        </AppStateProvider>
      </body>
    </html>
  );
}
