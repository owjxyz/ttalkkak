export function watchAppPath(browser, base, appPath) {
  const displayMode = browser.matchMedia('(display-mode: standalone)')
  const appEntry = browser.location.pathname.startsWith(appPath)

  function alignPath() {
    const standalone = browser.navigator.standalone === true || displayMode.matches
    if (appEntry === standalone) return true
    browser.location.replace(standalone ? appPath : base)
    return false
  }

  if (!alignPath()) return false
  displayMode.addEventListener('change', alignPath)
  return true
}
