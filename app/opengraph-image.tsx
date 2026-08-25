import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Rivai Fansuri Nasution — Frontend Developer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '54px 62px', color: '#edf2ee', backgroundColor: '#070a09', backgroundImage: 'linear-gradient(rgba(100,217,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(100,217,255,.08) 1px, transparent 1px)', backgroundSize: '64px 64px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, letterSpacing: 2, color: '#89948f' }}>
        <span>RFN / FRONTEND SYSTEMS</span><span style={{ color: '#b9f227' }}>AVAILABLE · GMT+7</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 82, lineHeight: .88, letterSpacing: -5, fontWeight: 700 }}>ENGINEERING<br /><span style={{ color: '#64d9ff' }}>DIGITAL ECOSYSTEMS</span></div>
        <div style={{ marginTop: 34, display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #26302c', paddingTop: 23, color: '#a9b3af', fontSize: 19 }}>
          <span>Rivai Fansuri Nasution · Frontend Developer</span><span>76+ PROJECTS / 15 ECOSYSTEMS / 5+ YEARS</span>
        </div>
      </div>
    </div>,
    size,
  );
}
