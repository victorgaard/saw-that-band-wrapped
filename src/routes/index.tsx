import { StoryPreview } from '#/components/StoryPreview'
import { isDev } from '#/lib/environment'
import { supabaseClient } from '#/lib/supabase'
import { GLOBAL_MOCK_DATA } from '#/mocks/global'
import { createFileRoute } from '@tanstack/react-router'

const { name, username, picture } = GLOBAL_MOCK_DATA.user

export const Route = createFileRoute('/')({
  component: Home,
  pendingComponent: () => <>Loading...</>,
  loader: async ({ context }) =>
    await context.queryClient.query({
      queryKey: ['user', { username }],
      queryFn: async () => {
        if (isDev) return { status: 'success', data: [GLOBAL_MOCK_DATA] }

        const { data, error } = await supabaseClient
          .from('Users')
          .select()
          .match({ username })

        if (error) return { status: 'error', error: error.message }

        return { status: 'success', data }
      },
      staleTime: 'static',
    }),
})

function Home() {
  const result = Route.useLoaderData()

  if (result.status === 'error') {
    return (
      <div className="text-red-500">Failed to load user: {result.error}</div>
    )
  }

  return <StoryPreview name={name} username={username} picture={picture} />
}
