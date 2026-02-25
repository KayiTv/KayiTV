# 🚀 KAYI TV — Complete Deployment & Custom Domain Guide

---

## STEP 1: Deploy to Vercel (Free Hosting)

### 1a. Push to GitHub
```bash
# In the kayi-tv folder:
git init
git add .
git commit -m "feat: KAYI TV v2 - continue watching, bug fixes"

# Create a new repo on github.com (name it: kayi-tv)
# Then run:
git remote add origin https://github.com/YOUR_USERNAME/kayi-tv.git
git branch -M main
git push -u origin main
```

### 1b. Connect to Vercel
1. Go to → https://vercel.com
2. Click **"Sign Up"** → use GitHub (free)
3. Click **"Add New Project"**
4. Select your **kayi-tv** repo
5. Vercel auto-detects Next.js — just click **Deploy** ✅
6. Wait ~2 minutes → your site is live at:
   `https://kayi-tv.vercel.app`

---

## STEP 2: Add a Custom Domain

### Option A — Free subdomain from Vercel
You already get: `https://kayi-tv-YOURNAME.vercel.app`
No cost, no setup needed.

### Option B — Buy your own domain (e.g. kayitv.com)
Recommended registrars:
- **Namecheap** → ~$9/year (best value)
- **Cloudflare** → ~$10/year (fastest DNS)
- **Google Domains** → ~$12/year (easiest)

### Option C — Connect custom domain to Vercel

**In Vercel dashboard:**
1. Go to your project → **Settings** → **Domains**
2. Click **Add Domain**
3. Type your domain (e.g. `kayitv.com`)
4. Vercel gives you DNS records to add

**In your Domain Registrar (e.g. Namecheap):**
1. Go to **DNS settings** for your domain
2. Add these records:

| Type  | Name | Value                    |
|-------|------|--------------------------|
| A     | @    | 76.76.21.21              |
| CNAME | www  | cns.vercel-dns.com       |

3. Wait 5–30 minutes for DNS to propagate
4. Vercel auto-generates a free SSL certificate ✅

---

## STEP 3: Future Updates

Every time you update your Google Sheet, the website auto-updates
(data is cached for 5 minutes via SWR).

To push code changes:
```bash
git add .
git commit -m "update: your change description"
git push
```
Vercel auto-deploys on every push! ✅

---

## 💡 Suggested Next Features

| Priority | Feature | Effort |
|----------|---------|--------|
| 🔥 High | **Episode descriptions** from Google Sheet | Easy |
| 🔥 High | **Share episode link** (deep linking) | Medium |
| ⭐ Medium | **Favorites/Watchlist** (localStorage) | Medium |
| ⭐ Medium | **Episode search** (not just series search) | Easy |
| ⭐ Medium | **Trending section** using Trending sheet column | Easy |
| 💡 Low | **PWA support** (install as app on phone) | Medium |
| 💡 Low | **Google Analytics** (track popular series) | Easy |
| 💡 Low | **Multi-language subtitles** (if CDN supports) | Hard |
| 💡 Low | **Series descriptions** from a 3rd sheet | Medium |
| 💡 Low | **Admin panel** to manage content via web | Hard |

---

## 📁 Project Structure

```
kayi-tv/
├── app/
│   ├── page.tsx          ← Main page logic
│   ├── layout.tsx        ← HTML head, fonts, metadata
│   └── globals.css       ← Global styles + animations
├── components/kayi/
│   ├── navbar.tsx        ← Top navigation + search
│   ├── hero-section.tsx  ← Auto-rotating featured banner
│   ├── series-grid.tsx   ← All series cards grid
│   ├── series-detail.tsx ← Season/episode list view
│   ├── continue-watching.tsx ← ✨ NEW: Resume row
│   ├── player-modal.tsx  ← Video player (HLS + quality)
│   ├── loading-screen.tsx
│   └── footer.tsx
├── hooks/
│   ├── use-continue-watching.ts  ← ✨ NEW: Progress tracking
│   └── use-toast.ts
├── lib/
│   ├── api.ts            ← Google Sheets fetch + quality URL builder
│   ├── types.ts          ← TypeScript types
│   └── utils.ts
├── vercel.json           ← ✨ NEW: Vercel deployment config
└── DEPLOY_GUIDE.md       ← This file!
```

---

## 🔧 Environment

No `.env` file needed — the Google Sheets API URL is public.
If you ever want to protect it, move it to Vercel environment variables.

