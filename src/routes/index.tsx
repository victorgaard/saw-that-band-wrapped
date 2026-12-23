import { StoryPreview } from '#/components/StoryPreview'
import { bandsQueryOptions, userQueryOptions } from '#/lib/query'
import { createFileRoute } from '@tanstack/react-router'
import z from 'zod'

const usernameSchema = z.object({
  username: z.string().trim().optional(),
})

export const Route = createFileRoute('/')({
  component: Home,
  pendingComponent: () => <>Loading...</>,
  validateSearch: usernameSchema,
  loaderDeps: ({ search: { username } }) => ({ username }),
  loader: async ({ context, deps }) => {
    if (!deps.username) return { user: undefined, bands: undefined }

    const user = await context.queryClient.query(
      userQueryOptions(deps.username),
    )
    const bands = await context.queryClient.query(bandsQueryOptions(user.id))
    return { user, bands }
  },
})

function Home() {
  const { user, bands } = Route.useLoaderData()
  if (!user) return <>Nothing</>
  return <StoryPreview data={{ user, bands }} />
}
