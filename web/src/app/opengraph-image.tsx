import { ImageResponse } from 'next/og'

export const alt = 'Claudetones: Sound Effects & Notifications for Claude Code'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0e0d0c',
          backgroundImage:
            'radial-gradient(circle at 50% 15%, rgba(217, 119, 87, 0.18) 0%, transparent 60%)',
          padding: '60px 70px',
          fontFamily: 'sans-serif',
          color: '#e7e1de',
          position: 'relative',
        }}
      >
        {/* Subtle grid pattern border */}
        <div
          style={{
            position: 'absolute',
            inset: '24px',
            border: '1px solid #2E2B28',
            borderRadius: '24px',
            pointerEvents: 'none',
          }}
        />

        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Logo Icon */}
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(217, 119, 87, 0.2)',
                border: '1px solid rgba(217, 119, 87, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#d97757',
                fontSize: '28px',
                fontWeight: 700,
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontSize: '32px',
                fontWeight: 600,
                letterSpacing: '-0.03em',
                color: '#ffffff',
              }}
            >
              claudetones
            </span>
          </div>

          {/* Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                padding: '6px 16px',
                borderRadius: '999px',
                backgroundColor: '#1C1917',
                border: '1px solid #352F2B',
                color: '#d97757',
                fontSize: '15px',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}
            >
              • 26 Agent Lifecycle Events
            </div>
            <div
              style={{
                padding: '6px 16px',
                borderRadius: '999px',
                backgroundColor: 'rgba(97, 197, 84, 0.15)',
                border: '1px solid rgba(97, 197, 84, 0.4)',
                color: '#61C554',
                fontSize: '15px',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}
            >
              100% Free &amp; Open Source
            </div>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              fontSize: '56px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              color: '#ffffff',
            }}
          >
            Give your Claude Code sounds on every{' '}
            <span style={{ color: '#d97757', marginLeft: '12px' }}>git commit.</span>
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#a8a29e',
              lineHeight: 1.5,
              maxWidth: '900px',
            }}
          >
            Acoustic feedback choreographed synchronously with every Claude Code agent event.
            Nostalgic chimes, thinking tickers, tactical pings, and victory fanfares.
          </div>
        </div>

        {/* Bottom Bar with Audio Visualizer & CLI Command */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #26221F',
            paddingTop: '28px',
          }}
        >
          {/* CLI Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#141210',
              padding: '12px 20px',
              borderRadius: '12px',
              border: '1px solid #2E2B28',
              fontFamily: 'monospace',
              fontSize: '16px',
              color: '#d6d3d1',
            }}
          >
            <span style={{ color: '#d97757', fontWeight: 700 }}>$</span>
            <span>claude plugin marketplace add parjanyaacoder/claudetones</span>
          </div>

          {/* Sound Library Metric */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#d97757', fontSize: '18px' }}>♬</span>
              <span style={{ fontFamily: 'monospace', fontSize: '16px', color: '#a8a29e' }}>
                1,802 Sound Library
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#61C554', fontSize: '18px' }}>⚡</span>
              <span style={{ fontFamily: 'monospace', fontSize: '16px', color: '#a8a29e' }}>
                0.12ms Native Latency
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
