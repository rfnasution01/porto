'use client';

import { useEffect, useMemo, useState } from 'react';

export type Project = {
  id: string;
  name: string;
  description: string;
  startAt: string;
  endAt: string;
  skills: string[];
  company: string;
  ecosystem: string;
  collection: string;
  images: string[];
  tags: string[];
  features: string[];
};

const ecosystemNames: Record<string, string> = {
  'campus ecosystem': 'Campus OS',
  'cbt ecosystem': 'Assessment OS',
  'crypto': 'Web3',
  'digital desa ecosystem': 'Digital Village',
  'fintech': 'Fintech',
  'games': 'Interactive',
  'gis-mapping': 'GIS & Mapping',
  'government ecosystem': 'GovTech',
  'health-ecosystem': 'HealthTech',
  'hr': 'HR Tech',
  'landing-page': 'Digital Experiences',
  'mobile-apps': 'Mobile Apps',
  'persiapan-cpns': 'CPNS Platform',
  'ppdb-ecosystem': 'Admission OS',
  'productivity-pwa': 'Productivity PWA',
  'school portal exosystem': 'School OS',
};

const labelEcosystem = (value: string) => ecosystemNames[value] || value.replaceAll('-', ' ');
const formatDate = (value: string) => new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(new Date(value));

export default function PortfolioClient({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState('');
  const [ecosystem, setEcosystem] = useState('all');
  const [company, setCompany] = useState('all');
  const [tag, setTag] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [active, setActive] = useState<Project | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const ecosystems = useMemo(() => Array.from(new Set(projects.map((project) => project.ecosystem))).sort(), [projects]);
  const companies = useMemo(() => Array.from(new Set(projects.map((project) => project.company))).sort(), [projects]);
  const tags = useMemo(() => Array.from(new Set(projects.flatMap((project) => project.tags))).sort((a, b) => a.localeCompare(b)), [projects]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return projects.filter((project) => {
      const searchable = [project.name, project.description, project.company, ...project.tags, ...project.skills].join(' ').toLowerCase();
      return (!keyword || searchable.includes(keyword))
        && (ecosystem === 'all' || project.ecosystem === ecosystem)
        && (company === 'all' || project.company === company)
        && (tag === 'all' || project.tags.includes(tag));
    });
  }, [projects, query, ecosystem, company, tag]);

  const hasFilters = query || ecosystem !== 'all' || company !== 'all' || tag !== 'all';
  const resetFilters = () => { setQuery(''); setEcosystem('all'); setCompany('all'); setTag('all'); };

  useEffect(() => {
    document.body.style.overflow = active || menuOpen ? 'hidden' : '';
    const close = (event: KeyboardEvent) => event.key === 'Escape' && (setActive(null), setMenuOpen(false));
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', close); };
  }, [active, menuOpen]);

  return <main>
    <header className="topbar">
      <a className="identity" href="#top"><span>RFN</span><i />Frontend Systems</a>
      <nav className={menuOpen ? 'open' : ''}>
        <a href="#systems" onClick={() => setMenuOpen(false)}>Systems</a>
        <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
      </nav>
      <div className="network"><i /> Medan / ID <b>GMT+7</b></div>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka navigasi">{menuOpen ? 'Close' : 'Menu'}</button>
    </header>

    <section className="hero" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <div className="orbit orbit-a" aria-hidden="true" /><div className="orbit orbit-b" aria-hidden="true" />
      <div className="hero-code">PORTFOLIO_PROTOCOL <span>V.2026</span></div>
      <div className="hero-copy">
        <p>Frontend developer dengan pengalaman 5+ tahun membangun sistem digital lintas industri.</p>
        <h1>ENGINEERING<br /><span>DIGITAL</span> ECOSYSTEMS</h1>
      </div>
      <div className="hero-bottom">
        <a href="#systems" className="explore">Explore systems <span>↓</span></a>
        <div className="hero-stat"><strong>{String(projects.length).padStart(2, '0')}</strong><span>Projects<br />deployed</span></div>
        <div className="hero-stat"><strong>{String(ecosystems.length).padStart(2, '0')}</strong><span>Product<br />ecosystems</span></div>
        <div className="hero-stat"><strong>5+</strong><span>Years in<br />production</span></div>
      </div>
    </section>

    <div className="chain-strip" aria-hidden="true">
      <div>{[...ecosystems, ...ecosystems].map((item, index) => <span key={`${item}-${index}`}>{labelEcosystem(item)} <b>✳</b></span>)}</div>
    </div>

    <section className="systems" id="systems">
      <div className="systems-title">
        <div className="protocol-label"><i /> PROJECT_DIRECTORY</div>
        <div><h2>All systems.</h2><p>Bukan hanya highlight. Seluruh produk, eksperimen, dan sistem yang pernah saya bangun tersedia di direktori ini.</p></div>
      </div>

      <div className="filter-console">
        <label className="search"><span>SEARCH_QUERY</span><div><b>⌕</b><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nama, teknologi, atau kata kunci..." /></div></label>
        <label><span>ECOSYSTEM</span><select value={ecosystem} onChange={(event) => setEcosystem(event.target.value)}><option value="all">All ecosystems ({ecosystems.length})</option>{ecosystems.map((item) => <option key={item} value={item}>{labelEcosystem(item)}</option>)}</select></label>
        <label><span>COMPANY</span><select value={company} onChange={(event) => setCompany(event.target.value)}><option value="all">All companies ({companies.length})</option>{companies.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span>TAG / DOMAIN</span><select value={tag} onChange={(event) => setTag(event.target.value)}><option value="all">All tags ({tags.length})</option>{tags.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>

      <div className="directory-bar">
        <div><i /> <strong>{filtered.length}</strong> of {projects.length} nodes visible {hasFilters && <button onClick={resetFilters}>Reset filters ×</button>}</div>
        <div className="view-switch"><button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Tampilan grid">▦</button><button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="Tampilan list">☷</button></div>
      </div>

      {filtered.length ? <div className={`project-directory ${view}`}>
        {filtered.map((project, index) => <article className="node" key={project.id}>
          <button className="node-image" onClick={() => setActive(project)} aria-label={`Buka ${project.name}`}>
            <img src={project.images[0]} alt={`Antarmuka ${project.name}`} loading="lazy" />
            <span className="node-code">NODE_{String(projects.indexOf(project) + 1).padStart(3, '0')}</span>
            <span className="open-node">Inspect node ↗</span>
          </button>
          <div className="node-content">
            <div className="node-meta"><span>{labelEcosystem(project.ecosystem)}</span><time>{project.endAt.slice(0, 4)}</time></div>
            <button className="node-title" onClick={() => setActive(project)}><h3>{project.name}</h3><span>↗</span></button>
            <p>{project.description}</p>
            <div className="node-tech">{project.skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div>
            <div className="node-company"><span>Built with</span>{project.company}</div>
          </div>
        </article>)}
      </div> : <div className="empty"><span>404 / NO_NODES</span><h3>Tidak ada proyek yang cocok.</h3><button onClick={resetFilters}>Reset semua filter</button></div>}
    </section>

    <section className="experience" id="experience">
      <div className="protocol-label"><i /> EXPERIENCE_LOG</div>
      <div className="experience-copy"><h2>From interface<br />to infrastructure.</h2><p>Saya bekerja bersama designer, backend engineer, QA, dan stakeholder untuk membawa produk dari requirement ke production.</p></div>
      <div className="career-log">
        {[
          ['2024—NOW', 'Frontend Developer', 'PT Sentra Web Media', 'React · TypeScript · Product Systems'],
          ['2023—2024', 'Frontend Developer', 'PT Cipta Integrasi Indonesia', 'HealthTech · React · RTK Query'],
          ['2023', 'Frontend Developer', 'PT Raksasa Indonesia', 'React · Material UI'],
          ['2022—2023', 'Software Engineer', 'PT Interprima Nusantara Mandiri', 'Node.js · Kubernetes · GCP'],
          ['2021—2022', 'Web Developer', 'Sumaterakopi.com', 'React · Responsive Web'],
        ].map((role, index) => <article key={role[1] + role[2]}><span>0{index + 1}</span><time>{role[0]}</time><div><h3>{role[1]}</h3><p>{role[2]}</p></div><code>{role[3]}</code></article>)}
      </div>
    </section>

    <footer id="contact">
      <div className="footer-grid" aria-hidden="true" />
      <div className="protocol-label"><i /> OPEN_CHANNEL</div>
      <div className="footer-main"><span>Have a system in mind?</span><a href="mailto:rivaifnasution@gmail.com">LET’S BUILD<br />THE NEXT <em>NODE.</em> <b>↗</b></a></div>
      <div className="footer-meta"><span>© 2026 RIVAI FANSURI NASUTION</span><a href="/CV_Rivai-Fansuri-Nasution.pdf" target="_blank">Download résumé ↗</a><a href="/Portfolio_Rivai-Fansuri-Nasution.pdf" target="_blank">Complete portfolio PDF ↗</a><a href="#top">Back to genesis ↑</a></div>
    </footer>

    {active && <div className="drawer-wrap" onMouseDown={() => setActive(null)}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Detail ${active.name}`} onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-head"><span><i /> NODE_CONNECTED</span><button onClick={() => setActive(null)}>Close [×]</button></div>
        <div className="drawer-media"><img src={active.images[0]} alt={`Antarmuka ${active.name}`} /></div>
        <div className="drawer-body">
          <div className="drawer-kicker">{labelEcosystem(active.ecosystem)} / {active.collection}</div>
          <h2>{active.name}</h2><p className="drawer-lead">{active.description}</p>
          <dl><div><dt>ASSOCIATED_WITH</dt><dd>{active.company}</dd></div><div><dt>EXECUTION</dt><dd>{formatDate(active.startAt)} — {formatDate(active.endAt)}</dd></div><div><dt>STACK_SIZE</dt><dd>{active.skills.length} technologies</dd></div></dl>
          <section><h3>CAPABILITIES</h3><ol>{active.features.map((feature, index) => <li key={feature}><span>{String(index + 1).padStart(2, '0')}</span>{feature}</li>)}</ol></section>
          <section><h3>TECH_PROTOCOL</h3><div className="drawer-tags">{active.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
          {active.images.length > 1 && <section><h3>VISUAL_OUTPUTS / {active.images.length}</h3><div className="gallery">{active.images.slice(1).map((image) => <img src={image} alt="Tampilan proyek lainnya" loading="lazy" key={image} />)}</div></section>}
        </div>
      </aside>
    </div>}
  </main>;
}
