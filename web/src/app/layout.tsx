import type { Metadata } from 'next'
import { Geist, JetBrains_Mono, Newsreader } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import { GITHUB_URL, SITE_URL } from '@/lib/catalog'
import './globals.css'

const geist = Geist({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

const SITE_TITLE = 'Claudetones: Sound Effects & Notifications for Claude Code'
const SITE_DESCRIPTION =
  'Claude Code plugin that plays a sound when Claude finishes, errors, or needs permission. Free, open source, one-line install.'

const MATERIAL_ICONS_URL =
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0,0&icon_names=add,add_box,arrow_forward,arrow_outward,audiotrack,auto_awesome,celebration,check,check_circle,chevron_left,chevron_right,close,cloud,cloud_upload,code,content_copy,desktop_windows,download,expand_less,expand_more,folder,graphic_eq,headphones,hourglass_top,keyboard_arrow_down,laptop_mac,left_panel_close,library_music,memory,menu,mic,more_horiz,music_note,notifications,package_2,pause,pending,play_arrow,play_circle,public,queue_music,radio_button_unchecked,replay,right_panel_close,search,settings,share,shield,speed,stop,terminal,tune,verified,volume_up,warning,water_drop&display=swap'

const softwareApplicationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Claudetones',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'macOS, Linux, Windows',
  url: SITE_URL,
  downloadUrl: `${SITE_URL}/install.sh`,
  softwareVersion: '1.0',
  license: 'https://opensource.org/licenses/MIT',
  description: SITE_DESCRIPTION,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  author: {
    '@type': 'Person',
    name: 'Parjanya Shukla',
    url: 'https://github.com/parjanyaacoder',
  },
  sameAs: [GITHUB_URL],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Claudetones',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'Claude Code notification sound',
    'play sound when Claude Code finishes',
    'Claude Code hooks',
    'Claude Code sound effects',
    'Claude Code plugin',
    'claudetones',
    'Claude Code soundpack',
    'developer tools',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    siteName: 'Claudetones',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${geist.variable} ${jetbrainsMono.variable} ${newsreader.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={MATERIAL_ICONS_URL} rel="stylesheet" />
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="Claudetones LLM Summary" />
        <link rel="alternate" type="text/markdown" href="/llms-full.txt" title="Claudetones Full LLM Documentation" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationJsonLd),
          }}
        />
      </head>
      <body className="bg-[#151311] text-[#e7e1de] antialiased selection:bg-[#d97757] selection:text-[#151311] min-h-screen">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
