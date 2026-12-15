# Andrian A. Mateo: Interactive Career Portfolio

An original pixel-art village game that doubles as the portfolio. Each building opens one required section. A **Plain Portfolio** button (top right) switches to a normal scrolling page with the same content, and `?view=plain` opens it directly.

| Building | Section required by the brief |
|---|---|
| About | Hero & positioning statement (photo, name, target role, pitch, LinkedIn / GitHub / PDF resume) |
| Skills | Skills matrix with familiarity tiers (no percentage bars) |
| Sample Works | The two flagship case studies: INVENTORYMS and FiLMS |
| Documents | Documentation artifact: Developer Guide, Cover Letter, Resume |
| Education | Education timeline |
| Contacts | Contact form + email, LinkedIn, GitHub |

## Files
`index.html` (all content) · `styles.css` (plain view) · `game.css` + `game.js` (the village) · `script.js` (tabs, theme, contact form) · `assets/` (photo, resume PDF, developer guide PDF)

## Before you publish: check these
0. **FiLMS case study.** The yellow highlighted lines (tech stack, why you chose it, real testing results) need your real details. Replace them, then delete the highlight.
1. **GitHub repo links.** Both "View on GitHub" buttons and the clone command in the Developer Guide point to `github.com/andrianmateo` (INVENTORYMS clone URL: `.../INVENTORYMS.git`). Once your repos exist and are **public**, change the buttons to the exact repo URLs, and confirm the repo name in the guide.
2. **Resume.** `assets/resume.pdf` was generated from the details you gave me. Review it, or replace it with your own PDF using the same filename.
3. **Dates.** Education dates are exactly as you wrote them. Check them against your records.
4. **Cover letter.** It's a sample with "[Company Name]". Keep it as an example, or write it for a real employer.
5. **Photo.** `assets/photo.jpg` is cropped from your picture. It has a stylized neon look, so a plain, well-lit headshot may look more professional to employers. To swap it, replace the file and keep the name.

## Publish free (GitHub Pages)
1. Create a repo (e.g. `portfolio`) and upload the contents of this folder, with `index.html` at the top level.
2. Settings → Pages → Deploy from a branch → `main` / root → Save.
3. Your site appears at `https://andrianmateo.github.io/portfolio/`. (Netlify: drag and drop this folder at app.netlify.com/drop.)
4. On the **live** URL, click every link: resume download, LinkedIn, GitHub, both project buttons, developer-guide PDF, email.

## 5-minute defense plan (game version)
Use the **Jump to** buttons rather than walking, so no time is lost. Open the page before class and make sure the sound is off.

| Time | Do | Say |
|---|---|---|
| 0:00–1:00 | Open **About** | Introduce yourself, your target role (Junior Web Developer) and the value pitch. Say it without reading, and end with one proof point: "I built INVENTORYMS for small cafés." |
| 1:00–3:00 | Jump to **Sample Works** (start with INVENTORYMS) | Problem (paper and spreadsheet errors waste perishable stock) → why Django, MySQL and Tailwind → what you built → results (duplicate prevention, live search). Talk about the shop owner, not the code. |
| 3:00–4:00 | Jump to **Documents** | Explain who the Developer Guide is for, how a newcomer gets running in 15 minutes, and why the troubleshooting table is there. |
| 4:00–5:00 | Q&A | One technical and one behavioral question (below). |

**Technical question: "Why did you choose Django and MySQL?"**
Django includes forms, validation, an ORM and templates, so one developer can deliver a full CRUD system on a deadline. MySQL enforces the relationships between products, categories and suppliers, is free, and runs through XAMPP on a small shop's computer. The tradeoff is that it's heavier than a no-framework approach, but there's far less custom code to maintain. Be ready to compare it with Node/Express or PostgreSQL.

**Behavioral question (STAR) skeleton: "Tell me about team conflict or scope creep."**
You said INVENTORYMS was a team project that you built entirely yourself, so a real story may be available there. Fill in what actually happened:
- **S**ituation: what the team was doing and where the tension came from.
- **T**ask: what you were responsible for and the deadline.
- **A**ction: what you did (for example, listed the features, ranked them by user value and effort, agreed on a must-have set, parked the rest for later).
- **R**esult: what was delivered, and what you learned.
Use true details only. Panelists will ask follow-ups.

**Timing:** rehearse with a phone timer and aim to finish at 4:45. Have a backup: open `index.html` locally, or use the Plain Portfolio button if the game lags on the projector.
