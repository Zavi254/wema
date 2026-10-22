import { ImageResponse } from 'next/og';

export const alt = 'Wema';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#7C3AED',
          color: '#FFFFFF',
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>Wema</div>
        <div style={{ fontSize: 32, marginTop: 24, color: '#F3E8FF' }}>
          Real peer support when you need it most.
        </div>
      </div>
    ),
    { ...size },
  );
}
