# bacha.dev Website

Astro/Tailwind site for the Screeps Arena engineering devlog.

The content is based on the local Screeps Arena official server replica workspace:

- `screeps-arena-server` - TypeScript local match runner and replay writer.
- `arena-compat-checker` - strict official-vs-local replay comparison and API reports.
- `automation_copy_package` - Steam bridge automation for official replay/log capture.
- `arena-tournament-runner` - local ELO runner for bot pools.

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Deployment

This project is ready for Cloudflare Pages.

- Build command: `npm run build`
- Build output directory: `dist`
- Node version: `>=22.12.0`

## Content

Blog entries live in `src/content/blog`. Each post uses this frontmatter:

```yaml
title: "Post title"
description: "Short summary"
pubDate: 2026-05-23
author: "Bacha"
tags: ["screeps-arena"]
```
