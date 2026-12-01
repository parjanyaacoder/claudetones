import { ImageResponse } from 'next/og'

export const size = {
  width: 180,
  height: 180,
}
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          backgroundColor: '#151311',
          borderRadius: '38px',
          border: '6px solid rgba(217, 119, 87, 0.5)',
        }}
      >
        <div style={{ width: '14px', height: '32px', borderRadius: '7px', backgroundColor: '#d97757' }} />
        <div style={{ width: '14px', height: '74px', borderRadius: '7px', backgroundColor: '#ffb59e' }} />
        <div style={{ width: '14px', height: '108px', borderRadius: '7px', backgroundColor: '#d97757' }} />
        <div style={{ width: '14px', height: '64px', borderRadius: '7px', backgroundColor: '#ffb59e' }} />
        <div style={{ width: '14px', height: '28px', borderRadius: '7px', backgroundColor: '#d97757' }} />
      </div>
    ),
    { ...size }
  )
}
