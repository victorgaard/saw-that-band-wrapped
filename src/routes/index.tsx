import { StoryPreview } from '#/components/StoryPreview'
import { isDev } from '#/lib/environment'
import { supabaseClient } from '#/lib/supabase'
import { GLOBAL_MOCK_DATA } from '#/mocks/global'
import { createFileRoute } from '@tanstack/react-router'

const { user, bands } = GLOBAL_MOCK_DATA

export const Route = createFileRoute('/')({
  component: Home,
  pendingComponent: () => <>Loading...</>,
  loader: async ({ context }) =>
    await context.queryClient.query({
      queryKey: ['user', { username: user.username }],
      queryFn: async () => {
        if (isDev) return { status: 'success', data: [GLOBAL_MOCK_DATA] }

        const { data, error } = await supabaseClient
          .from('Users')
          .select()
          .match({ username: user.username })

        if (error) return { status: 'error', error: error.message }

        return { status: 'success', data }
      },
      staleTime: 'static',
    }),
})

function Home() {
  const userData = Route.useLoaderData()

  if (userData.status === 'error') {
    return (
      <div className="text-red-500">Failed to load user: {userData.error}</div>
    )
  }

  return <StoryPreview data={{ user, bands }} />
}
