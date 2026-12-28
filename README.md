# Raj Kumar Vankudoth — Portfolio

A recruiter-focused, responsive, static portfolio for a Python, Generative AI and AWS Cloud developer. Built as lightweight HTML, CSS and JavaScript, with no external runtime dependencies or backend.

## Local development
Requirements: Python 3 (standard library only for the build), optional Node.js for syntax checking.

```sh
python3 build.py
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a browser. The generated site is in `dist/`.

## Project layout
- `content.json` — editable resume-derived experience, technology categories, project case studies and contact details.
- `template.html` — semantic page structure and metadata.
- `build.py` — generates static HTML, robots.txt and sitemap.xml.
- `dist/assets/styles.css` — dark/light themes, responsive layout and typography.
- `dist/assets/app.js` — navigation, theme persistence and active section.
- `dist/assets/Raj_Kumar_V_Resume.pdf` — public-safe resume (phone number removed).
- `dist/assets/social-preview.png`, `favicon.svg` — sharing and browser identity assets.

## Updating content
Edit `content.json` and, if needed, `template.html`. Run the build again. Update the resume PDF only with a public-safe copy. Add professional social and repository links only once you have verified their URLs. Avoid invented achievements or metrics.

## Production build

```sh
SITE_URL=https://your-domain.example python3 build.py
```

Set SITE_URL to the exact public origin (no path). This generates canonical and Open Graph URLs plus the sitemap and robots.txt.

## Deploy to Vercel or Netlify
Upload this repository to your Git provider. Create a project/site and select the repository. Use a static/no-framework preset, run the build command above (substitute your domain) and set the output directory to `dist`. Alternatively, upload the generated `dist` folder to a compatible static host. No API keys, environment secrets, databases or backend services are required.

## Custom domain
Use the hosting provider's domain settings to add your chosen domain, follow its DNS verification instructions, enable HTTPS, then rebuild with the verified public origin as SITE_URL. Confirm /sitemap.xml and social preview image are served at the resulting URL.

## Privacy and content
The public resume excludes the personal phone number. The site displays the supplied email, mobile number and LinkedIn profile. It intentionally omits missing profile photos, GitHub links, certification credentials, institution and graduation year rather than guessing. The project diagrams are simplified representations of the implementation described in the resume, not proprietary screenshots or full internal architecture.
