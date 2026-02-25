import type { Episode, SeriesGroup, SeriesInfo, QualityOption } from './types'
export { QUALITY_OPTIONS } from './types'

const API_URL =
  'https://script.google.com/macros/s/AKfycbw4gwQWbSkJlgNXddNZSqVt9ZxNBmZ6jImX9Pn8O0M8nlbfqcAw2tVuXqlnmO7xbSbq6w/exec'

export async function fetchEpisodes(): Promise<Episode[]> {
  const response = await fetch(API_URL, { redirect: 'follow' })
  const data = await response.json()
  return data.filter(
    (i: Record<string, unknown>) => i.Title && String(i.Title).trim() !== ''
  )
}

export function getYoutubeThumbnail(url: string): string {
  if (!url) return ''
  // Handle youtu.be short links
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1]?.split('?')[0]
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
  }
  // Handle youtube.com/watch?v= links
  if (url.includes('youtube.com/watch')) {
    const match = url.match(/[?&]v=([^&]+)/)
    if (match) return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`
  }
  // Handle maxresdefault.jpg links (already thumbnail)
  if (url.includes('img.youtube.com')) return url
  // Handle ibb.co or other direct image links
  if (url.includes('ibb.co') || url.includes('.jpg') || url.includes('.png') || url.includes('.webp')) return url
  return url
}

export function buildQualityUrl(
  originalUrl: string,
  quality: QualityOption
): string {
  if (!originalUrl) return ''

  // Handle cdn.fastmotion.io URLs
  // Pattern: .../uuid/1080p/video.m3u8 or .../uuid/video_1080p.m3u8
  if (originalUrl.includes('cdn.fastmotion.io')) {
    // Pattern 1: /1080p/video.m3u8 -> /720p/video.m3u8
    const patternA = originalUrl.replace(
      /\/(1080p|720p|480p|360p)\/video\.m3u8/,
      `/${quality}/video.m3u8`
    )
    if (patternA !== originalUrl) return patternA

    // Pattern 2: /video_1080p.m3u8 -> /video_720p.m3u8
    const patternB = originalUrl.replace(
      /\/video_(1080p|720p|480p|360p)\.m3u8/,
      `/video_${quality}.m3u8`
    )
    if (patternB !== originalUrl) return patternB
  }

  // Handle cdn.videas.fr URLs
  // Pattern: .../1080p.m3u8 -> .../720p.m3u8
  if (originalUrl.includes('cdn.videas.fr')) {
    return originalUrl.replace(
      /\/(1080p|720p|480p|360p)\.m3u8/,
      `/${quality}.m3u8`
    )
  }

  return originalUrl
}

export function groupBySeries(
  episodes: Episode[],
  seriesInfoMap: Map<string, SeriesInfo>
): SeriesGroup[] {
  const groups = new Map<string, SeriesGroup>()

  for (const ep of episodes) {
    const cat = ep.Category
    if (!cat) continue

    if (!groups.has(cat)) {
      const info = seriesInfoMap.get(cat)
      groups.set(cat, {
        name: cat,
        thumbnail: info?.Thumbnail || getYoutubeThumbnail(ep.Thumbnail),
        type: info?.Type || 'Series',
        episodes: [],
        seasons: [],
      })
    }

    const group = groups.get(cat)!
    group.episodes.push(ep)

    const season = Number(ep.Season)
    if (season && !group.seasons.includes(season)) {
      group.seasons.push(season)
    }
  }

  // Sort seasons and episodes within each group
  for (const group of groups.values()) {
    group.seasons.sort((a, b) => a - b)
    group.episodes.sort((a, b) => Number(a['EP No']) - Number(b['EP No']))
  }

  return Array.from(groups.values())
}

// Series metadata from the second sheet
export const SERIES_INFO: SeriesInfo[] = [
  { Title: 'Kurulus Orhan', Thumbnail: 'https://i.ibb.co/ymrJ2ZVg/x.jpg', Type: 'Series', ID: 'a1dfb563' },
  { Title: 'Mehmed Fetihler Sultani', Thumbnail: 'https://i.ibb.co/Sw31Bp8t/x.jpg', Type: 'Series', ID: 'f99eeff5' },
  { Title: 'Kurulus Osman', Thumbnail: 'https://i.ibb.co/TBhFhnBs/x.jpg', Type: 'Series', ID: 'e601c993' },
  { Title: 'Selahaddin Eyyubi', Thumbnail: 'https://i.ibb.co/LhrKW9FH/x.jpg', Type: 'Series', ID: '5c1e31ab' },
  { Title: 'Payitaht Abdul Hamid', Thumbnail: 'https://i.ibb.co/YTR7t8H5/x.jpg', Type: 'Series', ID: 'c5e50dc5' },
  { Title: 'Alparslan Buyuk Selcuklu', Thumbnail: 'https://i.ibb.co/zVPnzsv0/x.jpg', Type: 'Series', ID: '6f81556b' },
  { Title: 'Uyanis Buyuk Selcuklu', Thumbnail: 'https://i.ibb.co/jv9C6J77/x.jpg', Type: 'Series', ID: 'f88b10af' },
  { Title: 'Vefa Sultan', Thumbnail: 'https://i.ibb.co/fzgmDBt8/x.jpg', Type: 'Series', ID: '26d3bc7d' },
  { Title: 'Barbaroslar', Thumbnail: 'https://i.ibb.co/gFvw6ktK/x.jpg', Type: 'Series', ID: '8a94de07' },
  { Title: 'Malazgirt 1071', Thumbnail: 'https://i.ibb.co/Z6BvCcQ6/x.jpg', Type: 'Movie', ID: 'fb7cc85a' },
  { Title: 'Turkler Geliyor', Thumbnail: 'https://i.ibb.co/JRrBnnFF/x.jpg', Type: 'Movie', ID: '3104c839' },
  { Title: 'Young Ibn Sina', Thumbnail: 'https://i.ibb.co/dwrxkMN7/x.jpg', Type: 'Series', ID: '44433967' },
  { Title: 'Mevlana Celaleddin Rumi', Thumbnail: 'https://i.ibb.co/ksG19vvf/x.jpg', Type: 'Series', ID: '75531c78' },
  { Title: 'Kizil Elma', Thumbnail: 'https://i.ibb.co/N23FWYFZ/x.jpg', Type: 'Series', ID: 'ad86ff02' },
  { Title: 'Haysultan', Thumbnail: 'https://i.ibb.co/8DHMpjyC/x.jpg', Type: 'Series', ID: '887fd789' },
  { Title: 'Rise of Empires', Thumbnail: 'https://i.ibb.co/Mkys3VnP/x.jpg', Type: 'Series', ID: 'f75a3498' },
  { Title: 'Destan', Thumbnail: 'https://i.ibb.co/WvR6RkfL/x.jpg', Type: 'Series', ID: 'ccbdc5f9' },
  { Title: 'Dirilis Ertugrul', Thumbnail: 'https://i.ibb.co/PvTT0zKQ/x.jpg', Type: 'Series', ID: '7296067f' },
  { Title: 'The Journey of Love: Haci Bayram-i Veli', Thumbnail: 'https://i.ibb.co/DfpjjM3C/x.jpg', Type: 'Series', ID: 'ede1cce7' },
]
