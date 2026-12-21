# Sayed Aqib — Way of the Samurai

[Visit the portfolio](https://sayed-aqib-portfolio.vercel.app/) · [Projects](https://sayed-aqib-portfolio.vercel.app/#projects) · [Experience](https://sayed-aqib-portfolio.vercel.app/#experience) · [Selected work](https://sayed-aqib-portfolio.vercel.app/work/)

This Next.js portfolio has two static routes. The homepage tells the story in eight chapters. The work page adds project filters, technical details, skills, services and education. The `#work` bookmark starts at the fox illustration. `#projects` jumps to the first project and `#experience` opens the career chapters.

## Local preview

Use Node.js 22 or 24 and npm. In PowerShell, run the following from this directory.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview
```

Open [the portfolio](http://localhost:4173/). For live editing, run `npm.cmd run dev` and open [the development server](http://localhost:3000/). Next.js generates `out/index.html` during the build. Serve the export over HTTP so the fonts, scripts and media resolve from the site root.

## Content and artwork

- Edit profile, links and journey text in `data/profile.ts`. The `roles` in each chapter point to employer IDs in `data/portfolio.json`.
- Edit projects and work history in `data/portfolio.json`. The nine projects appear one per tail in list order. The homepage uses each project's `highlight`. Keep project and employer IDs stable so direct links to the archive continue to work. The work page includes the full project summaries and all job details. Set `href` only for a verified public repository. Keep the project categories `nlp`, `ml` and `data`.
- The eight chapters live under `components/sections/`. Edit the bio, counters and skills there.
- The two portraits share a transparent 1254 × 1254 AVIF file. A vertical divider at x = 627 separates the kimono and suit. The SVG and the clip path in `lib/motion.ts` use that coordinate system.
- Serve images, audio, fonts and licenses from `public/`. The original artwork stays in `assets/`. The Japanese font is a subset for the current labels. The speaker button loads `doomsday.mp3` on demand, with `doomsday.m4a` as the fallback.
- The call form opens a draft in the visitor’s email app. The copy button works on localhost and HTTPS. Requests require manual confirmation. Edit the times in `components/Booking.tsx`, in minutes after midnight in India. It offers 30-minute calls Monday through Saturday starting tomorrow.

## Motion and accessibility

The slash and ribbons use CSS. GSAP ScrollTrigger and Lenis load on first interaction or on direct navigation to a chapter. Each timeline initializes as its section approaches. Change the chapter lengths with `--travel` in `app/globals.css`. The fox section uses `--page-distance` per project. Its first screen introduces the skills. The long calendar scrolls normally.

Motion follows the operating system by default. Use the menu’s Motion button to override it for this tab. Short landscape viewports keep the portrait effect and use a continuous layout for the following sections. The portrait can be switched by tapping it even with motion off. Sound starts muted.

## Deploy

The Vercel project is `sayed-aqib-portfolio`. It uses Node.js 24, the Next.js preset, `npm ci` and `npm run build` from the repository root. The production branch is `main`. Test changes locally before pushing. To override the production URL for canonical links and social previews, set `NEXT_PUBLIC_SITE_URL` to the new HTTPS origin.

GitHub Pages uses the root `index.html` to forward older links to Vercel. Make portfolio changes in the Next.js source. The generated site lives in `out/` and stays out of Git.

## Verification

Run `npm run typecheck` and `npm run build`. Check portrait scrubbing, the chapter menu, the three journey controls, reduced motion, the work filters and the date picker on a phone and a laptop. Test a service link from the work page to confirm its topic appears in the call request.
