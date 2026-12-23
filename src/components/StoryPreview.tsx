import { buildConcertsWrapped } from '#/lib/wrappedHelper'
import type {
  BandWrappedSummary,
  ConcertsWrapped,
  ConcertYearItem,
  WrappedInput,
} from '#/lib/wrappedHelper'
import { useRef } from 'react'

type StoryPreviewProps = {
  data: WrappedInput
}

export const StoryPreview = ({ data }: StoryPreviewProps) => {
  const wrapped: ConcertsWrapped = buildConcertsWrapped(2026, data)

  const storyRef = useRef<HTMLDivElement>(null)

  const handleDownload = async () => {
    if (!storyRef.current) return
    const { toPng } = await import('html-to-image')

    const dataUrl = await toPng(storyRef.current, {
      width: 1080,
      height: 1920,
      pixelRatio: 1,
      style: {
        scale: '1',
        transform: 'none',
      },
    })

    const link = document.createElement('a')
    link.download = 'instagram-story.png'
    link.href = dataUrl
    link.click()
  }

  return (
    <div className="h-dvh w-full flex flex-col items-center justify-between p-4 overflow-hidden bg-neutral-950">
      <div className="flex-1 w-full min-h-0 flex items-center justify-center">
        <div className="@container h-full max-w-full aspect-9/16 overflow-hidden rounded-xl shadow-2xl">
          <div
            ref={storyRef}
            className="w-270 h-[1920px] origin-top-left bg-gray-400 flex flex-col p-16 scale-[calc(100cqh/1920px)]"
          >
            <section className="text-4xl">
              <header>
                {wrapped.user.picture && (
                  <img
                    src={wrapped.user.picture}
                    alt={wrapped.user.username}
                    width={64}
                    height={64}
                  />
                )}
                <div>
                  <h1>{wrapped.user.username} — 2026 Concerts Wrapped</h1>
                  <p>Account age: {wrapped.user.accountAge.formatted}</p>
                </div>
              </header>
              <div>
                <h2>Most Common Genre</h2>
                <p>
                  {wrapped.mostCommonGenre.genre ?? 'N/A'} (
                  {wrapped.mostCommonGenre.count})
                </p>
              </div>
              <div>
                <h2>2026 Concerts ({wrapped.concerts.length})</h2>
                <ul>
                  {wrapped.concerts.map((concert: ConcertYearItem) => (
                    <li
                      key={`${concert.bandId}-${concert.date}-${concert.location}`}
                    >
                      <img
                        src={concert.picture}
                        alt={concert.bandName}
                        width={40}
                        height={40}
                      />
                      <span>{concert.bandName}</span>
                      <span>{concert.date}</span>
                      <span>{concert.location}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>
                  Repeated Bands ({wrapped.bandsWhoRepeatedConcerts.length})
                </h2>
                <ul>
                  {wrapped.bandsWhoRepeatedConcerts.map((bandName: string) => (
                    <li key={bandName}>{bandName}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>Bands & Locations</h2>
                <ul>
                  {wrapped.bandsSummary.map((summary: BandWrappedSummary) => (
                    <li key={summary.bandId}>
                      <span>{summary.bandName}</span>
                      <span>{summary.uniqueLocationsInYear.join(', ')}</span>
                      {summary.repeatedConcertInYear && <span>Repeated</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className="mt-4 shrink-0 px-6 py-3 bg-white text-black font-medium rounded-full cursor-pointer"
      >
        Download Story (1080 x 1920)
      </button>
    </div>
  )
}
