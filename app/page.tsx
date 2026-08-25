import fs from 'node:fs';
import path from 'node:path';
import PortfolioClient, { type Project } from './PortfolioClient';

function findProjectFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return findProjectFiles(fullPath);
    return entry.name === 'data.json' ? [fullPath] : [];
  });
}

function getProjects(): Project[] {
  const root = path.join(process.cwd(), 'portfolio-assets');

  return findProjectFiles(root).map((file, index) => {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const relativeDirectory = path.relative(root, path.dirname(file));
    const segments = relativeDirectory.split(path.sep);
    const mediaDirectory = path.join(path.dirname(file), 'media');
    const media = fs.existsSync(mediaDirectory)
      ? fs.readdirSync(mediaDirectory).filter((name) => /\.(png|jpe?g|webp|gif)$/i.test(name)).sort()
      : [];
    const publicBase = relativeDirectory.split(path.sep).map(encodeURIComponent).join('/');

    return {
      id: `${segments.join('-')}-${index}`,
      name: data.nama_project,
      description: data.deskripsi_singkat,
      startAt: data.start_at,
      endAt: data.end_at,
      skills: data.skills || [],
      company: data.associated || 'Independent',
      ecosystem: segments[0],
      collection: segments.slice(1).join(' / ') || segments[0],
      images: media.map((name) => `/portfolio-assets/${publicBase}/media/${encodeURIComponent(name)}`),
      tags: data.tags || [],
      features: data.fitur || [],
    };
  }).sort((a, b) => b.endAt.localeCompare(a.endAt));
}

export default function Home() {
  return <PortfolioClient projects={getProjects()} />;
}
