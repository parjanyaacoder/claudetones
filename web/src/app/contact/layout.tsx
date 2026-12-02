import type { Metadata } from 'next'

const CONTACT_TITLE = 'Contact — Support, Custom Sound Packs & Sponsorships'
const CONTACT_DESCRIPTION =
  'Reach the Claudetones team for bug reports, custom Claude Code sound pack requests, or sponsorship inquiries.'

export const metadata: Metadata = {
  title: CONTACT_TITLE,
  description: CONTACT_DESCRIPTION,
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: `${CONTACT_TITLE} | Claudetones`,
    description: CONTACT_DESCRIPTION,
    url: '/contact',
    siteName: 'Claudetones',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${CONTACT_TITLE} | Claudetones`,
    description: CONTACT_DESCRIPTION,
  },
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
