# gs-fa
سایت دوزبانه بازی‌های همکاری (Astro، داده‌محور). شروع: `npm ci && npm run dev` — راهنمای کامل در `ai-handoff.md`.
دستورها: `npm run check` (تست داده) · `npm run build:demo` (گیت‌هاب) · `npm run build:vps` (سرور).

## انتشار روی GitHub Pages
1. مخزن بسازید (خالی)، سپس: `git remote add origin https://github.com/<user>/<repo>.git`
2. Settings → Pages → Source: **GitHub Actions**
3. `git push -u origin main` ← ورک‌فلو `ci-pages` تست می‌کند و منتشر می‌کند.
آدرس: `https://<user>.github.io/<repo>/` (BASE_PATH خودکار). دامنه دلخواه: متغیرهای مخزن `SITE_URL` و `BASE_PATH=/`.

