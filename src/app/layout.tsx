import '@/css/tailwind.css'
import 'katex/dist/katex.css'
import 'remark-github-blockquote-alert/alert.css'

import { Inter, Geist_Mono } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import siteMetadata from '@/data/siteMetadata'
import { getHomepageNews } from '@/lib/news'
import { ThemeProviders } from './theme-providers'
import { Metadata } from 'next'
import { ViewTransition } from 'react'

export const revalidate = 60

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    default: siteMetadata.title,
    template: `%s | ${siteMetadata.title}`,
  },
  description: siteMetadata.description,
  keywords: siteMetadata.keywords,
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteMetadata.siteUrl,
    siteName: siteMetadata.title,
    images: [siteMetadata.socialBanner],
    locale: 'en_US',
    type: 'website',
  },
  alternates: {
    canonical: siteMetadata.siteUrl,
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
    title: siteMetadata.title,
    description: siteMetadata.description,
    card: 'summary_large_image',
    images: [siteMetadata.socialBanner],
    creator: '@hoangndst',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const basePath = process.env.BASE_PATH || ''
  const gaId = siteMetadata.analytics?.googleAnalytics?.googleAnalyticsId
  const news = await getHomepageNews()

  return (
    <html
      lang={siteMetadata.language}
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning={true}
    >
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
      <link
        rel="mask-icon"
        href={`${basePath}/static/favicons/safari-pinned-tab.svg`}
        color="#5bbad5"
      />
      <meta name="msapplication-TileColor" content="#000000" />
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000" />
      <link rel="alternate" type="application/rss+xml" href={`${basePath}/feed.xml`} />
      <body
        className="bg-background text-foreground pl-[calc(100vw-100%)] antialiased"
        suppressHydrationWarning={true}
      >
        <a
          href="#main-content"
          className="bg-background text-foreground ring-ring sr-only z-50 rounded-none px-4 py-3 font-medium shadow-md focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-none focus:ring-2"
        >
          Skip to content
        </a>
        <ThemeProviders>
          <Header news={news} />
          <main id="main-content" tabIndex={-1} className="mb-auto outline-none">
            <ViewTransition default="none" enter="fade-in" exit="fade-out">
              {children}
            </ViewTransition>
          </main>
          <Footer />
        </ThemeProviders>
        <SpeedInsights />
        <Analytics />
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  )
}
