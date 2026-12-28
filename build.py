"""Compose static HTML from the editable portfolio content."""
from pathlib import Path
import json, html, os
ROOT=Path(__file__).parent
d=json.loads((ROOT/'content.json').read_text())
e=html.escape
def chips(items): return '<div class="chips">'+''.join(f'<span>{e(x)}</span>' for x in items)+'</div>'
def bullets(items): return '<ul>'+''.join(f'<li>{e(x)}</li>' for x in items)+'</ul>'
def highlights(): return ''.join(f'<div class="highlight"><strong>{e(x["value"])}</strong><div><h3>{e(x["label"])}</h3><p>{e(x["detail"])}</p></div></div>' for x in d['highlights'])
def experience():
    out=[]
    for i,x in enumerate(d['experience']):
        out.append(f'''<article class="timeline-item"><div class="timeline-marker"><span>{e(x["mark"])}</span></div><div class="timeline-card"><div class="role-header"><div><h3>{e(x["company"])}</h3><p class="role">{e(x["role"])}</p>{f'<p class="payroll">{e(x["payroll"])}</p>' if x.get("payroll") else ""}</div><div class="dates"><span>{e(x["date"])}</span><small>{e(x["location"])}</small></div></div><p class="role-desc">{e(x["description"])}</p>{bullets(x["points"][:2])}<details><summary>More responsibilities</summary>{bullets(x["points"][2:])}</details>{chips(x["tech"])}</div></article>''')
    return ''.join(out)
def skills():
    return ''.join(f'''<article class="skill-card {'skill-primary' if x.get("primary") else ""}"><div class="skill-heading"><span class="skill-symbol">{e(x["symbol"])}</span><h3>{e(x["name"])}</h3></div>{chips(x["items"])}</article>''' for x in d['skills'])
def projects():
    out=[]
    for x in d['projects']:
        diagram='<div class="project-diagram" aria-label="Simplified project implementation flow">'+''.join(f'<button type="button" class="diagram-node"><span>{e(a)}</span><small>{e(b)}</small></button>' for a,b in x['diagram'])+'</div>'
        out.append(f'''<article class="project-card" id="{e(x["id"])}"><div class="project-main"><div class="project-info"><p class="mono project-category">{e(x["category"])}</p><h3>{e(x["name"])}</h3><p class="project-meta">{e(x["company"])} · {e(x["date"])}</p><p class="project-desc">{e(x["description"])}</p>{chips(x["tech"][:5])}</div><div class="project-visual"><span class="mono subtle">IMPLEMENTATION FLOW</span>{diagram}</div></div><details class="project-details"><summary>Explore case study <span aria-hidden="true">+</span></summary><div class="case-body"><div><h4>Problem</h4><p>{e(x["problem"])}</p></div><div><h4>Solution</h4><p>{e(x["solution"])}</p></div><div class="case-wide"><h4>Technical implementation</h4>{bullets(x["features"])}</div><div class="case-wide"><h4>Impact</h4><p>{e(x["impact"])}</p></div><div class="case-wide"><h4>Technology stack</h4>{chips(x["tech"])}</div></div></details></article>''')
    return ''.join(out)
schema={"@context":"https://schema.org","@type":"Person","name":d["name"],"alternateName":d["branding"],"jobTitle":d["designation"],"email":d["email"],"address":{"@type":"PostalAddress","addressLocality":"Bengaluru","addressCountry":"IN"},"knowsAbout":["Python","Generative AI","Retrieval-Augmented Generation","AWS","LangGraph","Cloud engineering"]}
url=os.getenv('SITE_URL','').rstrip('/')
if url: schema['url']=url
text=(ROOT/'template.html').read_text()
vals={'PHONE':e(d['phone']),'TEL':e(d['phone'].replace(' ','')),'LINKEDIN':e(d['linkedin']),'SCHEMA':json.dumps(schema),'SUMMARY':e(d['summary']),'HIGHLIGHTS':highlights(),'ABOUT':''.join(f'<p>{e(p)}</p>' for p in d['about']),'EXPERIENCE':experience(),'SKILLS':skills(),'PROJECTS':projects(),'DEGREE':e(d['education']['degree']),'FIELD':e(d['education']['field']),'EDU_LOCATION':e(d['education']['location']),'EMAIL':e(d['email'])}
for key,val in vals.items(): text=text.replace('@@'+key+'@@',val)
if url:
    text=text.replace('content="/assets/social-preview.png"',f'content="{e(url)}/assets/social-preview.png"')
    text=text.replace('</head>',f'<link rel="canonical" href="{e(url)}/"><meta property="og:url" content="{e(url)}/"></head>')
(ROOT/'dist'/'index.html').write_text(text)
(ROOT/'dist'/'robots.txt').write_text('User-agent: *\nAllow: /\n'+(f'Sitemap: {url}/sitemap.xml\n' if url else ''))
if url: (ROOT/'dist'/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{e(url)}/</loc></url></urlset>\n')
