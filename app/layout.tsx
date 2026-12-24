import localFont from 'next/font/local'
import siteMetadata from '@/data/siteMetadata'
import { ThemeProvider } from '@/components/theme-provider'
import { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { BottomNav } from '@/components/bottom-nav'

import './global.css'
import { Providers } from './providers'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics'
import { CursorGlow } from '@/components/fx/cursor-glow'
import { CommandPalette } from '@/components/command-palette'

// Load Inter font
const inter = localFont({
  src: './fonts/inter-latin.woff2',
  display: 'swap',
  variable: '--font-inter',
  weight: '400 700',
})

// Load Poppins font
const poppins = localFont({
  src: [
    { path: './fonts/poppins-latin-500.woff2', weight: '500' },
    { path: './fonts/poppins-latin-600.woff2', weight: '600' },
    { path: './fonts/poppins-latin-700.woff2', weight: '700' },
  ],
  display: 'swap',
  variable: '--font-poppins',
})

// Load JetBrains Mono for terminal aesthetics
const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  display: 'swap',
  variable: '--font-jetbrains',
  weight: '400 700',
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    default: `${siteMetadata.title} | Associate Architect & AI Developer | 9+ Years Experience`,
    template: `%s | ${siteMetadata.title}`,
  },
  description: siteMetadata.description,
  keywords: siteMetadata.keywords,
  authors: [{ name: siteMetadata.author }],
  creator: siteMetadata.author,
  openGraph: {
    title: `${siteMetadata.title} | Associate Architect & AI Developer | 9+ Years Experience`,
    description: siteMetadata.description,
    url: './',
    siteName: siteMetadata.title,
    images: [
      {
        url: siteMetadata.socialBanner,
        width: 1200,
        height: 630,
        alt: `${siteMetadata.title} - Portfolio`,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  alternates: {
    canonical: './',
    types: {
      'application/rss+xml': `${siteMetadata.siteUrl}/feed.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    title: `${siteMetadata.title} | Associate Architect & AI Developer | 9+ Years Experience`,
    card: 'summary_large_image',
    images: [siteMetadata.socialBanner],
    creator: '@arkadooti',
    site: '@arkadooti',
    description: siteMetadata.description,
  },
  verification: {
    google: '', // Add your Google verification ID if available
    yandex: '', // Add your Yandex verification ID if available
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const basePath = process.env.BASE_PATH || ''

  return (
    <html
      lang={siteMetadata.language}
      className={`${inter.variable} ${poppins.variable} ${jetbrainsMono.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://minio-api.3027622.siliconpin.com" />
        <link rel="dns-prefetch" href="https://minio-api.3027622.siliconpin.com" />
        <link
          rel="apple-touch-icon"
          sizes="76x76"
          href={`${basePath}/static/favicons/apple-touch-icon.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={`${basePath}/static/favicons/favicon-32x32.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href={`${basePath}/static/favicons/favicon-16x16.png`}
        />
        <link rel="manifest" href={`${basePath}/static/favicons/site.webmanifest`} />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000" />
        <meta
          name="google-site-verification"
          content="Q_goUodclCKZr38sZFhH2UIJE3hEm3miydrju53Y1Pw"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: siteMetadata.author,
              jobTitle: 'Associate Architect',
              worksFor: {
                '@type': 'Organization',
                name: 'Tekion',
              },
              url: siteMetadata.siteUrl,
              sameAs: [siteMetadata.github, siteMetadata.linkedin, siteMetadata.x],
              description: siteMetadata.description,
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: siteMetadata.title,
              url: siteMetadata.siteUrl,
              description: siteMetadata.description,
              author: {
                '@type': 'Person',
                name: siteMetadata.author,
              },
            }),
          }}
        />
      </head>
      <body className="noise-texture">
        <GoogleAnalytics gaId={siteMetadata.analytics.googleAnalyticsId} />
        <Providers>
          <ThemeProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <CursorGlow />
              <CommandPalette />
              <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-grow pb-16 md:pb-0">{children}</main>
                <Footer />
                <BottomNav />
              </div>
            </TooltipProvider>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  )
}
