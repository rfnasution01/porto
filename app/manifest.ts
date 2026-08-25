import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rivai Fansuri Nasution — Frontend Developer',
    short_name: 'RFN Portfolio',
    description: 'Portfolio frontend developer specializing in React, Next.js, TypeScript, PWA, and Web3.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070a09',
    theme_color: '#070a09',
    lang: 'id-ID',
  };
}
