import type { Metadata } from 'next'

const WAITLIST_TITLE = 'Waitlist — Something New for Claude Code'
const WAITLIST_DESCRIPTION =
  'Join the early-access waitlist for the next plugin from Claudetones.'

export const metadata: Metadata = {
  title: WAITLIST_TITLE,
  description: WAITLIST_DESCRIPTION,
  alternates: {
    canonical: '/waitlist',
  },
  openGraph: {
    title: `${WAITLIST_TITLE} | Claudetones`,
    description: WAITLIST_DESCRIPTION,
    url: '/waitlist',
    siteName: 'Claudetones',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${WAITLIST_TITLE} | Claudetones`,
    description: WAITLIST_DESCRIPTION,
  },
}

export default function WaitlistLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
