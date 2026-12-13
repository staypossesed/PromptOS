import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
// Self-hosted via @fontsource-variable — no external network request at build time
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import "./motion.css";
import { cookies, headers } from "next/headers";
import { PostHogProvider } from "@/components/providers/posthog-provider";
import { MotionProvider } from "@/components/providers/motion-provider";
import { LanguageProvider } from "@/lib/i18n/language-provider";
import { requestLanguage } from "@/lib/i18n/request-language";
import { LANGUAGE_COOKIE_KEY } from "@/lib/i18n/config";

export const metadata: Metadata = {
  title: "Umprompt — Everyday help, made easier with AI",
  description:
    "Tell us what you need. Get clear instructions for your AI assistant or a useful first result, with simple guided steps. Try one task free.",
  icons: {
    icon: [{ url: "/icon.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

// Fine contour lines in the page margins. The center stays clear for reading.
function MarginDrawing() {
  return <div className="um-margins" aria-hidden="true">
    {["left","right"].map(side => <svg key={side} viewBox="0 0 180 680" preserveAspectRatio="none" fill="none" focusable="false">
      <g stroke="currentColor" strokeWidth="1.15">
        {Array.from({length: 9}, (_,i) => {
          const d = `M-12 ${70+i*13} C${160-i*7} ${165+i*9} ${12+i*3} 235 ${54+i*4} 324 S${182-i*7} ${465+i*12} -20 ${595+i*7}`;
          return <path key={i} d={d} vectorEffect="non-scaling-stroke" />;
        })}
      </g>
      <path className="um-ink" pathLength="1" stroke="#bf8052" strokeLinecap="round" strokeWidth="2.6" d="M-12 96 C146 183 18 235 62 324 S168 489 -20 609"/>
    </svg>)}
  </div>;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Keep request APIs outside fallback catches so Next preserves dynamic rendering.
  const requestCookies = await cookies();
  const requestHeaders = await headers();
  const lang = requestLanguage(requestCookies.get(LANGUAGE_COOKIE_KEY)?.value, requestHeaders.get("accept-language") ?? "");

  return (
    <html
      lang={lang}
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-paper antialiased text-ink-900 min-h-screen">
        <MarginDrawing />
        <PostHogProvider>
          <MotionProvider><LanguageProvider initialLanguage={lang}>{children}</LanguageProvider></MotionProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
