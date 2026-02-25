# 📥 Episode Download — Options for KAYI TV

Here are the best free & quick ways to add download support:

---

## Option 1: Direct M3U8 Download via yt-dlp (Best Quality, Free)

**How it works:** You expose a download button that passes the m3u8 URL to `yt-dlp` — the world's most powerful downloader.

**User experience:**
- User clicks Download → gets a command to run, OR you build a proxy endpoint

**Server-side approach (recommended):**
```ts
// app/api/download/route.ts
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')
  const title = searchParams.get('title') || 'episode'
  
  // Return a .m3u8 playlist redirect — browser + VLC can open it
  return NextResponse.redirect(url!)
}
```

Then in your download button:
```tsx
<a href={`/api/download?url=${encodeURIComponent(episode.URL)}&title=${episode.Title}`}>
  Download
</a>
```
**Cost:** Free  
**Quality:** 1080p  
**Speed:** Depends on CDN  

---

## Option 2: Cloudflare Worker as Download Proxy (Free, Fast)

Create a Cloudflare Worker that streams the m3u8 content back as an attachment.

```js
// worker.js
export default {
  async fetch(request) {
    const url = new URL(request.url)
    const target = url.searchParams.get('url')
    const response = await fetch(target)
    return new Response(response.body, {
      headers: {
        'Content-Disposition': 'attachment; filename="episode.m3u8"',
        'Content-Type': 'application/x-mpegURL',
      }
    })
  }
}
```
**Cost:** Free (100k req/day on free tier)  
**Speed:** ⚡ Fast (Cloudflare CDN)  
**Setup:** ~10 minutes on cloudflare.com  

---

## Option 3: Add a "Open in VLC" Button (Easiest, Zero Server)

No server needed. Just a button that opens VLC with the stream URL:

```tsx
<a href={`vlc://${episode.URL}`} className="download-btn">
  📺 Open in VLC
</a>
```

VLC is free and available on all platforms. Users can then record/download from within VLC.

**Cost:** $0  
**Complexity:** Trivial  
**Limitation:** User needs VLC installed  

---

## Option 4: Store MP4 files on Google Drive + Direct Download Links

For each episode, upload to Google Drive → Get shareable link → Add as a separate column "Download Link" in your Google Sheet.

In your Episode type, add:
```ts
'Download Link'?: string
```

Then in the player modal:
```tsx
{episode['Download Link'] && (
  <a href={episode['Download Link']} download className="download-btn">
    ⬇️ Download MP4
  </a>
)}
```
**Cost:** Free (15GB Google Drive)  
**Speed:** ⚡ Fast  
**Quality:** Whatever you upload  
**Limitation:** Manual uploading  

---

## Option 5: Telegram Bot (Most Popular Method)

Create a Telegram bot that sends episode files on request. Many Turkish series sites use this.

1. Create bot with @BotFather
2. Upload episodes to Telegram (unlimited storage for media)
3. Add "Download via Telegram" button that links to your bot

```tsx
<a href="https://t.me/YourBotName?start=episode123" target="_blank">
  📱 Download via Telegram
</a>
```
**Cost:** Free  
**Speed:** ⚡⚡ Very fast  
**Quality:** Up to 2GB files  
**Limitation:** Users need Telegram  

---

## 🏆 Recommended Combination

For KAYI TV, I recommend:
1. **Primary:** "Open in VLC" button (zero effort)
2. **Secondary:** Telegram bot for your followers
3. **Future:** Cloudflare Worker proxy for in-browser download

