import { buildConcertsWrapped } from '#/lib/wrappedHelper'
import type { WrappedInput } from '#/lib/wrappedHelper'
import { useRef, useState } from 'react'

type StoryPreviewProps = {
  data: WrappedInput
}

type GenreEntry = {
  genre: string
  count: number
}

type ArtistOption = {
  id: string
  name: string
  picture: string
}

export const StoryPreview = ({ data }: StoryPreviewProps) => {
  const wrapped = buildConcertsWrapped(2026, data)
  const storyRef = useRef<HTMLDivElement>(null)
  const observerRef = useRef<ResizeObserver | null>(null)

  const [scale, setScale] = useState(0.35)
  const [selectedBandId, setSelectedBandId] = useState('')

  const viewportRef = (node: HTMLDivElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }
    if (!node) return
    const update = () => {
      const rect = node.getBoundingClientRect()
      const next = Math.min(rect.width / 1080, rect.height / 1920)
      if (next > 0) setScale(next)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    observerRef.current = observer
  }

  const artistMap = new Map<string, ArtistOption>()
  for (const concert of wrapped.concerts) {
    if (!artistMap.has(concert.bandId)) {
      artistMap.set(concert.bandId, {
        id: concert.bandId,
        name: concert.bandName,
        picture: concert.picture,
      })
    }
  }
  const artistOptions = Array.from(artistMap.values())

  const featuredArtist = artistOptions.find((a) => a.id === selectedBandId) ||
    artistOptions[0] || { id: '', name: '', picture: '' }

  const genreCounts = new Map<string, number>()
  for (const concert of wrapped.concerts) {
    const raw = (concert as { genre?: string | null }).genre
    if (raw && raw.trim().length > 0) {
      const key = raw.trim()
      genreCounts.set(key, (genreCounts.get(key) ?? 0) + 1)
    }
  }

  const wrappedRecord = wrapped as unknown as {
    topGenres?: Array<GenreEntry>
    genres?: Array<GenreEntry>
  }

  const getTop5Genres = () => {
    const fromConcerts = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
    if (fromConcerts.length > 0) return fromConcerts
    if (wrappedRecord.topGenres?.length)
      return wrappedRecord.topGenres.slice(0, 5)
    if (wrappedRecord.genres?.length) return wrappedRecord.genres.slice(0, 5)
    if (wrapped.mostCommonGenre.genre) {
      return [
        {
          genre: wrapped.mostCommonGenre.genre,
          count: wrapped.mostCommonGenre.count,
        },
      ] 
    }
    return []
  }

  const top5Genres = getTop5Genres()

  const locationsSet = new Set<string>()
  for (const summary of wrapped.bandsSummary) {
    for (const loc of summary.uniqueLocationsInYear) {
      if (loc) locationsSet.add(loc)
    }
  }

  for (const concert of wrapped.concerts) {
    if (concert.location) locationsSet.add(concert.location)
  }

  const uniqueLocationsCount = locationsSet.size

  const handleDownload = async () => {
    if (!storyRef.current) return
    const { toPng } = await import('html-to-image')
    const dataUrl = await toPng(storyRef.current, {
      width: 1080,
      height: 1920,
      pixelRatio: 1,
      style: {
        width: '1080px',
        height: '1920px',
        transform: 'scale(1)',
        transformOrigin: 'top left',
      },
    })
    const link = document.createElement('a')
    link.download = `sawthat-wrapped-2026-${wrapped.user.username}.png`
    link.href = dataUrl
    link.click()
  }

  return (
    <div className="h-dvh w-full flex flex-col items-center justify-between gap-3 p-4 overflow-hidden bg-neutral-950 text-white">
      <div
        ref={viewportRef}
        className="flex-1 w-full min-h-0 flex items-center justify-center"
      >
        <div
          className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shrink-0"
          style={{
            width: Math.floor(1080 * scale),
            height: Math.floor(1920 * scale),
          }}
        >
          <div
            ref={storyRef}
            style={{
              width: 1080,
              height: 1920,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="bg-[#08080c] text-white relative overflow-hidden flex flex-col justify-between px-14 py-16 font-sans box-border"
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 18%, rgba(168, 85, 247, 0.42), rgba(16, 185, 129, 0.14) 38%, rgba(8, 8, 12, 0.96) 72%)',
              }}
            />
            <div
              className="pointer-events-none absolute -bottom-44 -right-40 w-215 h-215 rounded-full blur-3xl opacity-55"
              style={{
                background:
                  'conic-gradient(from 140deg, #f59e0b, #ec4899, #6366f1, #10b981, #f59e0b)',
              }}
            />
            <header className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="text-2xl font-black tracking-tight uppercase">
                  saw that band
                </span>
                <span className="text-white/40">/</span>
                <span className="text-xl font-mono uppercase tracking-[0.2em] text-amber-300">
                  2026 wrapped
                </span>
              </div>
              <span className="text-2xl font-mono uppercase tracking-[0.22em] text-white/75">
                @{wrapped.user.username}
              </span>
            </header>
            <section className="relative z-10 flex flex-col items-center text-center my-4">
              <div className="relative w-140 h-140 rounded-full p-2.5 bg-linear-to-tr from-amber-400 via-fuchsia-500 to-emerald-400 shadow-[0_30px_120px_rgba(168,85,247,0.45)]">
                {featuredArtist.picture ? (
                  <img
                    src={featuredArtist.picture}
                    alt={featuredArtist.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-8xl font-black text-white/80">
                    {wrapped.user.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <p className="mt-7 text-2xl font-mono uppercase tracking-[0.28em] text-amber-300">
                Featured Cover
              </p>
              <h1 className="mt-1 text-7xl font-black tracking-tight text-white max-w-235 truncate">
                {featuredArtist.name || 'Live Archive'}
              </h1>
            </section>
            <section className="relative z-10 grid grid-cols-2 gap-8 text-center">
              <div className="rounded-[40px] bg-white/6 border border-white/12 px-8 py-9 backdrop-blur-md">
                <div className="text-[128px] font-black leading-none tracking-tighter text-white tabular-nums">
                  {wrapped.concerts.length}
                </div>
                <div className="mt-3 text-2xl font-semibold uppercase tracking-[0.18em] text-white/75">
                  Concerts
                </div>
              </div>
              <div className="rounded-[40px] bg-white/6 border border-white/12 px-8 py-9 backdrop-blur-md">
                <div className="text-[128px] font-black leading-none tracking-tighter text-amber-300 tabular-nums">
                  {uniqueLocationsCount}
                </div>
                <div className="mt-3 text-2xl font-semibold uppercase tracking-[0.18em] text-white/75">
                  Locations
                </div>
              </div>
            </section>
            <section className="relative z-10 rounded-[44px] bg-white/6 border border-white/12 px-10 py-9 backdrop-blur-md">
              <div className="flex items-baseline justify-between mb-5">
                <h2 className="text-3xl font-black uppercase tracking-[0.16em] text-white">
                  Top Genres
                </h2>
                <span className="text-xl font-mono uppercase tracking-[0.2em] text-white/55">
                  2026
                </span>
              </div>
              {top5Genres.length > 0 ? (
                <ol className="space-y-3.5">
                  {top5Genres.map((item, idx) => (
                    <li
                      key={item.genre}
                      className="flex items-baseline justify-between gap-6 border-b border-white/10 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-baseline gap-5 min-w-0">
                        <span className="text-3xl font-black font-mono text-amber-300 tabular-nums shrink-0">
                          0{idx + 1}
                        </span>
                        <span className="text-4xl font-black tracking-tight text-white capitalize truncate">
                          {item.genre}
                        </span>
                      </div>
                      <span className="text-2xl font-mono font-bold text-white/70 tabular-nums shrink-0">
                        {item.count}x
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-4xl font-bold text-white/60">
                  No genre data yet
                </p>
              )}
            </section>
            <footer className="relative z-10 flex items-center justify-between text-2xl font-mono text-white/70 pt-2">
              <span className="font-bold text-white">
                sawthat.band/{wrapped.user.username}
              </span>
              <span>spotify-inspired wrapped</span>
            </footer>
          </div>
        </div>
      </div>
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-3 shrink-0">
        {artistOptions.length > 0 && (
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-neutral-900 border border-white/15 text-sm">
            <span className="text-neutral-400 font-mono uppercase text-xs">
              Cover artist
            </span>
            <select
              value={featuredArtist.id}
              onChange={(e) => setSelectedBandId(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              {artistOptions.map((artist) => (
                <option
                  key={artist.id}
                  value={artist.id}
                  className="bg-neutral-900 text-white"
                >
                  {artist.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          onClick={handleDownload}
          className="px-6 py-2.5 bg-white text-black font-semibold rounded-full cursor-pointer hover:bg-neutral-200 transition-colors"
        >
          Download Story (1080 x 1920)
        </button>
      </div>
    </div>
  )
}
