export async function loadPhrases(url, signal, fetcher = fetch) {
  let data
  try {
    const response = await fetcher(url, { signal, cache: 'no-store' })
    if (!response.ok) throw new Error('Request failed')
    data = await response.json()
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new Error('문장을 불러오지 못했습니다.')
  }

  const phrases = Array.isArray(data?.quotes)
    ? data.quotes.filter(phrase => typeof phrase === 'string' && phrase.trim())
    : []
  if (phrases.length === 0) throw new Error('연습할 문장이 없습니다.')
  return phrases
}

export function randomOtherIndex(length, history, excludeCount) {
  if (length < 2) return 0
  const recentCount = Math.min(excludeCount, length - 1)
  const excluded = new Set(history.slice(Math.max(0, history.length - recentCount)))
  const candidates = []
  for (let index = 0; index < length; index++) {
    if (!excluded.has(index)) candidates.push(index)
  }
  return candidates[Math.floor(Math.random() * candidates.length)]
}
