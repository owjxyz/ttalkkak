import { useEffect, useState } from 'react'
import { loadWebFont } from './customization.js'

export function useFontPreviews(fonts, webFont) {
  const [families, setFamilies] = useState({})

  useEffect(() => {
    setFamilies({})
    if (!fonts) return

    let cancelled = false
    const faces = []
    const urls = new Set(fonts.map(font => font.url))
    urls.delete(webFont?.url)
    for (const url of urls) {
      loadWebFont(url).then(face => {
        if (cancelled) return
        document.fonts.add(face)
        faces.push(face)
        setFamilies(current => ({ ...current, [url]: face.family }))
      }).catch(() => {
        if (!cancelled) setFamilies(current => ({ ...current, [url]: null }))
      })
    }
    return () => {
      cancelled = true
      for (const face of faces) document.fonts.delete(face)
    }
  }, [fonts, webFont])

  return url => webFont?.url === url ? webFont.face.family : families[url]
}
