import { ImageResponse } from 'next/og';

export const alt = 'BAHA — Street-Level Flood Navigation for Naga City';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #12324F 0%, #1B4FA0 55%, #01B7D4 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.35)',
              fontSize: '28px',
              fontWeight: 700,
            }}
          >
            B
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '1px' }}>
              BAHA
            </span>
            <span style={{ fontSize: '16px', color: '#D7F6FF' }}>
              The Gastos Committee · TGC Systems Solutions
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div style={{ fontSize: '58px', fontWeight: 700, lineHeight: 1.1 }}>
            Street-level flood height before you dispatch.
          </div>
          <div style={{ fontSize: '26px', color: '#D8E2FF', lineHeight: 1.35 }}>
            Banta ng Agos Flood Height Assessment · Naga City IoT telemetry, human-scale passability tags & fixed-route PUV detour safety net.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', fontSize: '18px', fontWeight: 600 }}>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: '6px',
              background: '#0F766E',
            }}
          >
            Abot Bukong-bukong
          </span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: '6px',
              background: '#B45309',
            }}
          >
            Abot Tuhod
          </span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: '6px',
              background: '#BA1A1A',
            }}
          >
            Abot Bewang+
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}