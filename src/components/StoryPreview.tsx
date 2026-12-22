import type { Database } from '#/lib/database.types'
import { useRef } from 'react'

type StoryPreviewProps = Pick<
  Database['public']['Tables']['Users']['Row'],
  'username' | 'name' | 'picture'
>

export const StoryPreview = ({
  username,
  name,
  picture,
}: StoryPreviewProps) => {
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
            <h1 className="text-7xl font-bold text-white">
              Saw that Band Wrapped 2026
            </h1>
            <h1 className="text-7xl font-bold text-white">{name}</h1>
            <h1 className="text-7xl font-bold text-white">{username}</h1>
            <div className="size-24">{picture && <img src={picture} />}</div>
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
