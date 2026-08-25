from __future__ import annotations

import html
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ASSET_ROOT = ROOT / "portfolio-assets"
DOCS = ROOT / "docs"
MEDIA_OUT = DOCS / "portfolio-media"
HTML_OUT = DOCS / "portfolio-rivai.html"

ECOSYSTEM_NAMES = {
    "campus ecosystem": "Campus OS",
    "cbt ecosystem": "Assessment OS",
    "crypto": "Web3 & Blockchain",
    "digital desa ecosystem": "Digital Village",
    "fintech": "Financial Technology",
    "games": "Interactive & Games",
    "government ecosystem": "Government Technology",
    "health-ecosystem": "Healthcare Systems",
    "hr": "Human Resources",
    "landing-page": "Digital Experiences",
    "mobile-apps": "Mobile Applications",
    "persiapan-cpns": "CPNS Learning Platform",
    "ppdb-ecosystem": "Student Admission OS",
    "productivity-pwa": "Productivity PWA",
    "school portal exosystem": "School Management OS",
}


def esc(value: object) -> str:
    return html.escape(str(value or ""))


def clean_date(value: str) -> str:
    if not value:
        return "-"
    year, month, *_ = value.split("-")
    months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
    return f"{months[int(month) - 1]} {year}"


def ecosystem_label(value: str) -> str:
    return ECOSYSTEM_NAMES.get(value, value.replace("-", " ").title())


def create_thumbnail(source: Path, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image = image.convert("RGB")
        canvas = Image.new("RGB", (1200, 720), "#e9ecea")
        image.thumbnail((1200, 720), Image.Resampling.LANCZOS)
        x = (1200 - image.width) // 2
        y = (720 - image.height) // 2
        canvas.paste(image, (x, y))
        canvas.save(destination, "JPEG", quality=76, optimize=True, progressive=True)


def load_projects() -> list[dict]:
    projects = []
    MEDIA_OUT.mkdir(parents=True, exist_ok=True)
    for index, data_file in enumerate(sorted(ASSET_ROOT.rglob("data.json")), 1):
        data = json.loads(data_file.read_text(encoding="utf-8"))
        relative = data_file.parent.relative_to(ASSET_ROOT)
        ecosystem = relative.parts[0]
        media_dir = data_file.parent / "media"
        images = sorted([item for item in media_dir.iterdir() if item.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}])
        thumb_name = f"project-{index:03d}.jpg"
        create_thumbnail(images[0], MEDIA_OUT / thumb_name)
        projects.append({
            "id": index,
            "name": data["nama_project"],
            "description": data["deskripsi_singkat"],
            "start": data["start_at"],
            "end": data["end_at"],
            "skills": data.get("skills", []),
            "company": data.get("associated", "Independent"),
            "ecosystem": ecosystem,
            "collection": " / ".join(relative.parts[1:]) or ecosystem,
            "tags": data.get("tags", []),
            "features": data.get("fitur", []),
            "thumbnail": f"portfolio-media/{thumb_name}",
        })
    return sorted(projects, key=lambda item: (ecosystem_label(item["ecosystem"]), item["end"], item["name"]), reverse=False)


def project_card(project: dict, global_number: int) -> str:
    skills = "".join(f"<span>{esc(skill)}</span>" for skill in project["skills"][:6])
    features = "".join(f"<li>{esc(feature)}</li>" for feature in project["features"][:4])
    tags = " · ".join(project["tags"][:5])
    return f"""
    <article class="project-card">
      <div class="visual">
        <img src="{esc(project['thumbnail'])}" alt="Screenshot {esc(project['name'])}">
        <span class="node">NODE_{global_number:03d}</span>
        <div class="visual-meta"><span>{esc(ecosystem_label(project['ecosystem']))}</span><span>{esc(project['end'][:4])}</span></div>
      </div>
      <div class="project-content">
        <div class="project-head"><div><div class="collection">{esc(project['collection'])}</div><h3>{esc(project['name'])}</h3></div><span class="project-number">{global_number:02d}</span></div>
        <p class="description">{esc(project['description'])}</p>
        <dl><div><dt>Associated with</dt><dd>{esc(project['company'])}</dd></div><div><dt>Timeline</dt><dd>{clean_date(project['start'])} - {clean_date(project['end'])}</dd></div></dl>
        <div class="stack">{skills}</div>
        <div class="features"><strong>Key capabilities</strong><ul>{features}</ul></div>
        <div class="tags">{esc(tags)}</div>
      </div>
    </article>"""


def build_html(projects: list[dict]) -> str:
    grouped: dict[str, list[dict]] = defaultdict(list)
    for project in projects:
        grouped[project["ecosystem"]].append(project)
    companies = Counter(project["company"] for project in projects)
    all_skills = Counter(skill for project in projects for skill in project["skills"])
    year_min = min(project["start"][:4] for project in projects)
    year_max = max(project["end"][:4] for project in projects)

    index_items = "".join(
        f'<li><span>{number:02d}</span><strong>{esc(ecosystem_label(ecosystem))}</strong><em>{len(items):02d} projects</em></li>'
        for number, (ecosystem, items) in enumerate(sorted(grouped.items(), key=lambda item: ecosystem_label(item[0])), 1)
    )
    company_items = "".join(f"<li><span>{esc(name)}</span><strong>{count:02d}</strong></li>" for name, count in companies.most_common())
    skill_cloud = "".join(f"<span>{esc(name)}</span>" for name, _ in all_skills.most_common(18))

    sections = []
    global_number = 0
    for section_number, (ecosystem, items) in enumerate(sorted(grouped.items(), key=lambda item: ecosystem_label(item[0])), 1):
        cards = []
        for project in sorted(items, key=lambda item: item["end"], reverse=True):
            global_number += 1
            cards.append(project_card(project, global_number))
        sections.append(f"""
        <section class="ecosystem-section">
          <header class="ecosystem-head"><div><span>ECOSYSTEM_{section_number:02d}</span><h2>{esc(ecosystem_label(ecosystem))}</h2></div><strong>{len(items):02d}<small>projects</small></strong></header>
          {''.join(cards)}
        </section>""")

    return f"""<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Portfolio Rivai Fansuri Nasution</title>
<style>
@page{{size:A4;margin:11mm}}*{{box-sizing:border-box}}html,body{{margin:0}}body{{font-family:Arial,Helvetica,sans-serif;color:#17201c;background:#fff;font-size:9pt;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}}.cover{{height:275mm;background:#07100d;color:#eef4f0;padding:17mm;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;break-after:page}}.cover:before{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(100,217,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(100,217,255,.08) 1px,transparent 1px);background-size:18mm 18mm}}.cover:after{{content:"";position:absolute;width:150mm;height:150mm;border:1px solid rgba(100,217,255,.3);border-radius:50%;right:-45mm;top:18mm;box-shadow:0 0 80px rgba(185,242,39,.1)}}.cover>*{{position:relative;z-index:1}}.cover-top,.cover-stats,.cover-footer{{display:flex;justify-content:space-between;font-family:monospace;font-size:8pt;letter-spacing:1px;text-transform:uppercase}}.cover-top i{{display:inline-block;width:6px;height:6px;border-radius:50%;background:#b9f227;margin-right:8px;box-shadow:0 0 9px #b9f227}}.cover-title small{{display:block;font:8pt monospace;color:#64d9ff;letter-spacing:2px;margin-bottom:12mm}}.cover h1{{font-size:47pt;line-height:.82;letter-spacing:-3px;margin:0;max-width:160mm}}.cover h1 span{{color:#b9f227}}.cover-subtitle{{margin-top:10mm;color:#8fa099;font-size:11pt;max-width:100mm;line-height:1.6}}.cover-stats{{border-top:1px solid #26362f;padding-top:7mm}}.cover-stat strong{{display:block;font-size:25pt;color:#fff;letter-spacing:-1px}}.cover-stat span{{font-size:7pt;color:#84948d}}.cover-footer{{color:#84948d}}.intro{{min-height:275mm;break-after:page;padding:7mm 4mm}}.eyebrow{{font:7.5pt monospace;color:#577c15;letter-spacing:1.2px;text-transform:uppercase}}.intro h2{{font-size:31pt;line-height:.95;letter-spacing:-1.5px;margin:7mm 0 5mm}}.intro-lead{{max-width:145mm;font-size:11pt;color:#52605a;line-height:1.6}}.intro-grid{{display:grid;grid-template-columns:1.25fr .75fr;gap:12mm;margin-top:12mm}}.index{{list-style:none;margin:0;padding:0;border-top:1px solid #bec9c3}}.index li{{display:grid;grid-template-columns:10mm 1fr auto;gap:4mm;border-bottom:1px solid #d9dfdc;padding:3.2mm 0;align-items:center}}.index li>span{{font:7pt monospace;color:#7a8781}}.index strong{{font-size:9pt}}.index em{{font:7pt monospace;color:#60706a;font-style:normal}}.intro-aside h3{{font:7.5pt monospace;text-transform:uppercase;letter-spacing:1px;color:#577c15;border-bottom:1px solid #bec9c3;padding-bottom:3mm;margin:0 0 3mm}}.companies{{list-style:none;padding:0;margin:0 0 9mm}}.companies li{{display:flex;justify-content:space-between;padding:2.1mm 0;border-bottom:1px solid #e0e5e2;font-size:8pt}}.companies strong{{font-family:monospace;color:#577c15}}.skill-cloud{{display:flex;flex-wrap:wrap;gap:2mm}}.skill-cloud span{{border:1px solid #c9d2cd;padding:1.7mm 2.2mm;font:7pt monospace}}.intro-note{{margin-top:9mm;padding:5mm;background:#edf4df;border-left:2px solid #87b12c;font-size:8pt;line-height:1.55}}.ecosystem-section{{break-before:page}}.ecosystem-head{{height:28mm;background:#07100d;color:#fff;padding:6mm 7mm;margin-bottom:5mm;display:flex;align-items:center;justify-content:space-between;break-after:avoid}}.ecosystem-head span{{font:7pt monospace;color:#64d9ff;letter-spacing:1px}}.ecosystem-head h2{{font-size:22pt;line-height:1;margin:2mm 0 0;letter-spacing:-1px}}.ecosystem-head>strong{{font:27pt monospace;color:#b9f227;display:flex;align-items:flex-end;gap:2mm}}.ecosystem-head small{{font:6.5pt monospace;color:#899990;text-transform:uppercase;margin-bottom:2mm}}.project-card{{min-height:112mm;border:1px solid #c9d2cd;display:grid;grid-template-columns:42% 58%;align-items:start;margin-bottom:5mm;break-inside:avoid;overflow:hidden}}.visual{{width:100%;height:fit-content;align-self:start;background:#e6ebe8;border-right:1px solid #c9d2cd;border-bottom:1px solid #c9d2cd;position:relative;display:block}}.visual img{{display:block;width:100%;height:auto;object-fit:contain;background:#e6ebe8}}.node{{position:absolute;left:3mm;top:3mm;background:#07100d;color:#64d9ff;padding:2mm 2.5mm;font:6.5pt monospace}}.visual-meta{{background:#07100d;color:#a9b5af;padding:3mm;display:flex;justify-content:space-between;font:6.5pt monospace;text-transform:uppercase}}.project-content{{min-height:112mm;padding:5mm;display:flex;flex-direction:column;min-width:0}}.project-head{{display:flex;justify-content:space-between;gap:4mm;border-bottom:1px solid #c9d2cd;padding-bottom:3mm}}.collection{{font:6.5pt monospace;text-transform:uppercase;color:#62831b;margin-bottom:1.5mm}}.project-head h3{{font-size:15pt;line-height:1.05;letter-spacing:-.5px;margin:0}}.project-number{{font:8pt monospace;color:#8b9791}}.description{{font-size:8.3pt;color:#4e5b55;line-height:1.45;margin:3mm 0}}dl{{display:grid;grid-template-columns:1fr 1fr;margin:0 0 3mm;border-top:1px solid #e0e5e2;border-bottom:1px solid #e0e5e2}}dl div{{padding:2mm 0}}dt{{font:5.8pt monospace;color:#79857f;text-transform:uppercase}}dd{{font-size:7.2pt;margin:1mm 0 0;font-weight:bold}}.stack{{display:flex;flex-wrap:wrap;gap:1.3mm;margin-bottom:3mm}}.stack span{{font:5.8pt monospace;border:1px solid #cbd4cf;padding:1.1mm 1.5mm}}.features strong{{font:6pt monospace;text-transform:uppercase;color:#62831b}}.features ul{{margin:1.5mm 0 0;padding-left:4mm;font-size:7pt;line-height:1.35}}.features li{{margin-bottom:.8mm}}.tags{{margin-top:auto;padding-top:2mm;border-top:1px solid #e0e5e2;font:5.8pt monospace;color:#74817b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}.end-page{{height:275mm;break-before:page;background:#07100d;color:#eef4f0;padding:17mm;display:flex;flex-direction:column;justify-content:space-between}}.end-page small{{font:8pt monospace;color:#64d9ff;letter-spacing:2px}}.end-page h2{{font-size:45pt;line-height:.86;letter-spacing:-3px;margin:0}}.end-page h2 span{{color:#b9f227}}.contact-link{{font-size:16pt;border-bottom:1px solid #53615b;padding-bottom:4mm}}.end-meta{{display:flex;justify-content:space-between;font:7pt monospace;color:#84948d;text-transform:uppercase}}
</style></head><body>
<section class="cover"><div class="cover-top"><span><i></i> Professional portfolio</span><span>Edition / 2026</span></div><div class="cover-title"><small>RIVAI FANSURI NASUTION / FRONTEND DEVELOPER</small><h1>YEARS OF CRAFT.<br><span>PRODUCTS</span><br>THAT WORK.</h1><p class="cover-subtitle">Selama 5+ tahun, saya mengubah kebutuhan kompleks menjadi produk digital yang jelas, cepat, andal, dan siap digunakan di dunia nyata.</p></div><div class="cover-stats"><div class="cover-stat"><strong>{len(projects):02d}</strong><span>Projects delivered</span></div><div class="cover-stat"><strong>{len(grouped):02d}</strong><span>Industry ecosystems</span></div><div class="cover-stat"><strong>{len(companies):02d}</strong><span>Professional collaborations</span></div><div class="cover-stat"><strong>{year_min}-{year_max}</strong><span>Years of continuous work</span></div></div><div class="cover-footer"><span>Medan, Indonesia / GMT+7</span><span>rivai-nasution.vercel.app</span></div></section>
<section class="intro"><span class="eyebrow">00 / My track record</span><h2>Experience is best<br>proven through work.</h2><p class="intro-lead">Saya percaya pengalaman tidak cukup dijelaskan melalui jabatan dan durasi kerja. Portfolio ini merangkum produk yang benar-benar saya kerjakan: dari sistem pemerintahan, pendidikan, dan kesehatan hingga aplikasi produktivitas, mobile, serta Web3. Setiap halaman menunjukkan bagaimana saya menerjemahkan kebutuhan menjadi antarmuka yang dapat digunakan dan dikembangkan.</p><div class="intro-grid"><ol class="index">{index_items}</ol><aside class="intro-aside"><h3>Associated with</h3><ul class="companies">{company_items}</ul><h3>Core technology index</h3><div class="skill-cloud">{skill_cloud}</div><div class="intro-note">Setiap proyek mewakili tantangan, proses belajar, dan tanggung jawab yang membentuk saya sebagai Frontend Developer. Detail sensitif tetap dibatasi untuk menghormati kerahasiaan perusahaan dan produk.</div></aside></div></section>
{''.join(sections)}
<section class="end-page"><small>COMPLETE_WORK_RECORD / {len(projects):03d}_PROJECTS</small><h2>READY TO BRING<br>THIS EXPERIENCE<br><span>TO YOUR TEAM.</span></h2><a class="contact-link" href="mailto:rivaifnasution@gmail.com">Mari berdiskusi: rivaifnasution@gmail.com</a><div class="end-meta"><span>Rivai Fansuri Nasution</span><span>Frontend Developer</span><span>rivai-nasution.vercel.app</span></div></section>
</body></html>"""


if __name__ == "__main__":
    projects = load_projects()
    HTML_OUT.write_text(build_html(projects), encoding="utf-8")
    print(f"Generated {HTML_OUT} with {len(projects)} projects")
