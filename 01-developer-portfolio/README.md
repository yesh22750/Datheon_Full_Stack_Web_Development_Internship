# Personal Developer Portfolio & Project Showcase

A sleek, responsive, zero-build developer portfolio built with **semantic HTML5**, **modern CSS3 (Flexbox & CSS Grid)**, and **vanilla JavaScript (ES6+)**—ready to open locally or deploy immediately to **Vercel**, **Netlify**, or **GitHub Pages**.

## Folder Structure

```text
developer-portfolio/
├── index.html                  # Semantic HTML5 portfolio (Header, Hero, About, Skills, Projects, Contact)
├── resume.html                 # Dedicated print / Save-as-PDF resume page
├── css/
│   └── styles.css              # Mobile-first CSS3, Dark/Light theme tokens, responsive Grid/Flexbox
├── js/
│   ├── projects.js             # Project catalog, category filters, and accessible modal popups
│   └── main.js                 # Theme toggle, mobile hamburger drawer, scroll-spy, form & copy actions
├── assets/
│   └── images/                 # Custom SVG avatar, favicon, and project preview thumbnails
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow for GitHub Pages
├── vercel.json                 # Vercel static hosting & security headers
├── netlify.toml                # Netlify static hosting & security headers
└── README.md
```

## Key Features

- **Mobile-First Responsive Layout**: Uses CSS Grid & Flexbox with progressive breakpoints (`640px`, `768px`, `1024px`).
- **Dark / Light Theme Toggle**: Respects OS preference on initial visit, avoids theme flicker, and persists preference in `localStorage`.
- **Smooth Scrolling & Active Scroll-Spy**: Highlights the active navigation link as you scroll.
- **Mobile Hamburger Menu**: Accessible drawer with `aria-expanded`, `Escape` key support, and auto-close on link selection.
- **Interactive Project Showcase**: Filter projects by category (`All`, `Full-Stack`, `Frontend`, `Cloud & DevOps`) and inspect full case studies in an accessible modal popup.
- **Printable Resume (`resume.html`)**: Dedicated CV view styled with `@media print` for clean PDF export.
- **Contact Section**: One-click email copy with toast notification + validated contact form (Netlify Forms compatible out of the box).

## Customize Your Details

1. **Identity & Bio**: Edit `index.html` and `resume.html` to update your name, bio, experience timeline, education, email, and social URLs.
2. **Projects**: Update the `PROJECTS` array in `js/projects.js` with your real projects, GitHub links, and live URLs.
3. **Colors & Typography**: Adjust CSS custom properties at the top of `css/styles.css`.
4. **Images**: Replace the SVGs in `assets/images/` with your headshot or project screenshots (keep the filenames or update the `src` paths).

## Local Preview

Open `index.html` directly in your browser, or start any static server:

```bash
npx serve .
# or
python -m http.server 8080
```

## Live Deployment

### Option 1: Vercel
```bash
npm i -g vercel
vercel --prod
```
Or push to GitHub and import the repository in the Vercel dashboard (`vercel.json` is already included).

### Option 2: Netlify
- Drag and drop the `developer-portfolio` folder into [Netlify Drop](https://app.netlify.com/drop), **or**
- Connect your Git repo (`netlify.toml` and `data-netlify="true"` on the contact form are preconfigured).

### Option 3: GitHub Pages
1. Push this folder to a GitHub repository with a `main` branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow will automatically publish your site on every push to `main`.
