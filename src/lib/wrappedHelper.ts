import type { Json, Tables } from './database.types'

type User = Tables<'Users'>
type Band = Omit<Tables<'Bands'>, 'user_id'>

export type ConcertJson = {
  date: string
  location: string
}

export type ParsedConcertDate = {
  day: number
  month: number
  year: number
  raw: string
}

export type UserWrappedSummary = {
  user: User
  username: string
  picture: string | null
  accountAge: {
    years: number
    months: number
    days: number
    totalDays: number
    formatted: string
  }
}

export type ConcertYearItem = {
  bandId: string
  bandName: string
  picture: string
  genres: string[]
  date: string
  location: string
}

export type BandWrappedSummary = {
  bandId: string
  bandName: string
  picture: string
  yearConcertsCount: number
  repeatedConcertInYear: boolean
  uniqueLocationsInYear: string[]
}

export type ConcertsWrapped = {
  year: number
  user: UserWrappedSummary
  concerts: ConcertYearItem[]
  mostCommonGenre: {
    genre: string | null
    count: number
    ranking: Array<{ genre: string; count: number }>
  }
  bandsSummary: BandWrappedSummary[]
  bandsWhoRepeatedConcerts: string[]
}

export type WrappedInput = {
  user: User
  bands: Band[]
}

function parseGenresJson(genre: NonNullable<Json>): string[] {
  if (!Array.isArray(genre)) return []
  return genre.filter((item): item is string => typeof item === 'string')
}

function parseConcertsJson(concerts: NonNullable<Json>): ConcertJson[] {
  if (!Array.isArray(concerts)) return []
  const parsed: ConcertJson[] = []
  for (const item of concerts) {
    if (
      typeof item === 'object' &&
      item !== null &&
      !Array.isArray(item) &&
      typeof item.date === 'string' &&
      typeof item.location === 'string'
    ) {
      parsed.push({ date: item.date, location: item.location })
    }
  }
  return parsed
}

export function parseDdMmYyyy(dateStr: string): ParsedConcertDate | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dateStr.trim())
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const check = new Date(Date.UTC(year, month - 1, day))
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null
  }
  return { day, month, year, raw: dateStr }
}

export function extractUserWrappedSummary(
  user: User,
  referenceDate: Date = new Date(),
): UserWrappedSummary {
  const created = new Date(user.created_at)
  const diffMs = Math.max(0, referenceDate.getTime() - created.getTime())
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  let years = referenceDate.getUTCFullYear() - created.getUTCFullYear()
  let months = referenceDate.getUTCMonth() - created.getUTCMonth()
  let days = referenceDate.getUTCDate() - created.getUTCDate()
  if (days < 0) {
    months -= 1
    const prevMonthLastDay = new Date(
      Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), 0),
    ).getUTCDate()
    days += prevMonthLastDay
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  years = Math.max(0, years)
  const formatted = `${years}y ${months}m ${days}d`
  return {
    user,
    username: user.username,
    picture: user.picture,
    accountAge: {
      years,
      months,
      days,
      totalDays,
      formatted,
    },
  }
}

export function extractConcertsByYear(
  year: number,
  bands: Band[],
): ConcertYearItem[] {
  const results: ConcertYearItem[] = []
  for (const band of bands) {
    const genres = parseGenresJson(band.genre)
    const concerts = parseConcertsJson(band.concerts)
    for (const concert of concerts) {
      const parsed = parseDdMmYyyy(concert.date)
      if (parsed && parsed.year === year) {
        results.push({
          bandId: band.id,
          bandName: band.band,
          picture: band.picture,
          genres,
          date: concert.date,
          location: concert.location,
        })
      }
    }
  }
  return results
}

export function getMostCommonGenreByYear(
  year: number,
  bands: Band[],
): {
  genre: string | null
  count: number
  ranking: Array<{ genre: string; count: number }>
} {
  const counts = new Map<string, number>()
  for (const band of bands) {
    const hasConcertInYear = parseConcertsJson(band.concerts).some(
      (c) => parseDdMmYyyy(c.date)?.year === year,
    )
    if (!hasConcertInYear) continue
    for (const rawGenre of parseGenresJson(band.genre)) {
      const g = rawGenre.trim().toLowerCase()
      if (!g) continue
      counts.set(g, (counts.get(g) ?? 0) + 1)
    }
  }
  const ranking = Array.from(counts.entries())
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre))
  return {
    genre: ranking[0]?.genre ?? null,
    count: ranking[0]?.count ?? 0,
    ranking,
  }
}

export function getBandsWrappedSummariesByYear(
  year: number,
  bands: Band[],
): BandWrappedSummary[] {
  const summaries: BandWrappedSummary[] = []
  for (const band of bands) {
    const concertsInYear = parseConcertsJson(band.concerts).filter(
      (c) => parseDdMmYyyy(c.date)?.year === year,
    )
    if (concertsInYear.length === 0) continue
    const seenConcertKeys = new Set<string>()
    let repeatedConcertInYear = false
    const locationsSet = new Set<string>()
    for (const concert of concertsInYear) {
      const normalizedLocation = concert.location.trim()
      if (normalizedLocation) {
        locationsSet.add(normalizedLocation)
      }
      const key = `${concert.date.trim()}|${normalizedLocation.toLowerCase()}`
      if (seenConcertKeys.has(key)) {
        repeatedConcertInYear = true
      } else {
        seenConcertKeys.add(key)
      }
    }
    if (!repeatedConcertInYear && concertsInYear.length > 1) {
      const datesOnly = concertsInYear.map((c) => c.date.trim())
      repeatedConcertInYear = new Set(datesOnly).size !== datesOnly.length
    }
    summaries.push({
      bandId: band.id,
      bandName: band.band,
      picture: band.picture,
      yearConcertsCount: concertsInYear.length,
      repeatedConcertInYear,
      uniqueLocationsInYear: Array.from(locationsSet),
    })
  }
  return summaries
}

export function buildConcertsWrapped(
  year: number,
  data: WrappedInput,
  referenceDate: Date = new Date(),
): ConcertsWrapped {
  const user = extractUserWrappedSummary(data.user, referenceDate)
  const concerts = extractConcertsByYear(year, data.bands)
  const mostCommonGenre = getMostCommonGenreByYear(year, data.bands)
  const bandsSummary = getBandsWrappedSummariesByYear(year, data.bands)
  const bandsWhoRepeatedConcerts = bandsSummary
    .filter((b) => b.repeatedConcertInYear)
    .map((b) => b.bandName)
  return {
    year,
    user,
    concerts,
    mostCommonGenre,
    bandsSummary,
    bandsWhoRepeatedConcerts,
  }
}
