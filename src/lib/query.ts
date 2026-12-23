import { queryOptions } from '@tanstack/react-query'
import { supabaseClient } from './supabase'

export const userQueryOptions = (username: string) =>
  queryOptions({
    queryKey: ['user', { username }],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .from('Users')
        .select()
        .match({ username })
        .single()

      if (error) throw new Error(error.message)
      return data
    },
    staleTime: Infinity,
    enabled: Boolean(username),
  })

export const bandsQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['bands', { id }],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .from('Bands')
        .select()
        .eq('user_id', id)
        .order('band', { ascending: true })

      if (error) throw new Error(error.message)
      return data
    },
    staleTime: Infinity,
    enabled: Boolean(id),
  })
