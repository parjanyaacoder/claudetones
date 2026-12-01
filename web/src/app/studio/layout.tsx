import type { Metadata } from 'next'

const STUDIO_TITLE = 'Pack Studio — Build Your Own Claude Code Sound Pack'
const STUDIO_DESCRIPTION =
  'Browse 1,802 sound clips, assign custom notification sounds to 26 Claude Code hook events, and export your own Claude Code sound pack.'

export const metadata: Metadata = {
  title: STUDIO_TITLE,
  description: STUDIO_DESCRIPTION,
  alternates: {
    canonical: '/studio',
  },
  openGraph: {
    title: `${STUDIO_TITLE} | Claudetones`,
    description: STUDIO_DESCRIPTION,
    url: '/studio',
    siteName: 'Claudetones',
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: STUDIO_TITLE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${STUDIO_TITLE} | Claudetones`,
    description: STUDIO_DESCRIPTION,
    images: ['/opengraph-image'],
  },
}

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
