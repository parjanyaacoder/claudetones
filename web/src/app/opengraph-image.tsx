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
          backgroundColor: '#110f0d',
          backgroundImage:
            'radial-gradient(circle at 50% 10%, rgba(217, 119, 87, 0.22) 0%, transparent 58%)',
          padding: '60px 70px',
          fontFamily: 'sans-serif',
          color: '#e7e1de',
          position: 'relative',
        }}
      >
        {/* Subtle inner frame border */}
        <div
          style={{
            position: 'absolute',
            inset: '24px',
            border: '1px solid #2E2B28',
            borderRadius: '24px',
            display: 'flex',
          }}
        />

        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Claudetones Equalizer Logo */}
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                backgroundColor: 'rgba(217, 119, 87, 0.16)',
                border: '1.5px solid rgba(217, 119, 87, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <div style={{ width: '4px', height: '10px', borderRadius: '2px', backgroundColor: '#d97757' }} />
              <div style={{ width: '4px', height: '22px', borderRadius: '2px', backgroundColor: '#ffb59e' }} />
              <div style={{ width: '4px', height: '30px', borderRadius: '2px', backgroundColor: '#d97757' }} />
              <div style={{ width: '4px', height: '18px', borderRadius: '2px', backgroundColor: '#ffb59e' }} />
              <div style={{ width: '4px', height: '9px', borderRadius: '2px', backgroundColor: '#d97757' }} />
            </div>
            <span
              style={{
                fontSize: '34px',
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
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 16px',
                borderRadius: '999px',
                backgroundColor: '#1C1917',
                border: '1px solid #352F2B',
                color: '#d97757',
                fontSize: '15px',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}
            >
              <div style={{ width: '7px', height: '7px', borderRadius: '999px', backgroundColor: '#d97757' }} />
              <span>26 Claude Code Hooks</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '7px 16px',
                borderRadius: '999px',
                backgroundColor: 'rgba(97, 197, 84, 0.14)',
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '8px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: '58px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
              color: '#ffffff',
            }}
          >
            <span>Give your Claude Code sounds</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px' }}>
              <span>on every</span>
              <span style={{ color: '#d97757' }}>git commit.</span>
            </div>
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#a8a29e',
              lineHeight: 1.48,
              maxWidth: '900px',
            }}
          >
            Notification sounds and tactile audio cues when Claude finishes, errors, runs bash, or asks for permission.
          </div>
        </div>

        {/* Bottom Bar with CLI Command & Metrics */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #26221F',
            paddingTop: '26px',
          }}
        >
          {/* CLI Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#181513',
              padding: '12px 20px',
              borderRadius: '12px',
              border: '1px solid #2E2B28',
              fontFamily: 'monospace',
              fontSize: '16px',
              color: '#e7e1de',
            }}
          >
            <span style={{ color: '#d97757', fontWeight: 700 }}>$</span>
            <span>claude plugin marketplace add parjanyaacoder/claudetones</span>
          </div>

          {/* Sound Library Metrics */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: '#d97757' }} />
              <span style={{ fontFamily: 'monospace', fontSize: '16px', color: '#cdc5bb' }}>
                1,802 Sound Clips
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: '#61C554' }} />
              <span style={{ fontFamily: 'monospace', fontSize: '16px', color: '#cdc5bb' }}>
                0ms Terminal Lag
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
