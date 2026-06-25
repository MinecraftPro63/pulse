import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/shared/theme-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pulse.ai — One workspace. Infinite intelligence.",
  description:
    "Pulse.ai unifies AI chat, file uploads, knowledge search, code & website generation, multi-agent workflows, image generation and project management in a single intelligent workspace.",
  keywords: [
    "Pulse.ai",
    "AI workspace",
    "multi-agent",
    "AI chat",
    "knowledge base",
    "code generation",
    "website generation",
    "image generation",
    "project management",
  ],
  authors: [{ name: "Pulse.ai" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Pulse.ai — One workspace. Infinite intelligence.",
    description: "The AI workspace that thinks with you. Chat, generate, search and ship — all in one place.",
    siteName: "Pulse.ai",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse.ai — One workspace. Infinite intelligence.",
    description: "The AI workspace that thinks with you.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
