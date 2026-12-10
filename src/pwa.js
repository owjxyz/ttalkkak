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

export function prepareOffline(serviceWorker, scriptURL, showStatus) {
  const isControlled = () => serviceWorker.controller?.scriptURL === scriptURL
  const needsSetup = !isControlled()

  function onControllerChange() {
    if (!isControlled()) return
    serviceWorker.removeEventListener('controllerchange', onControllerChange)
    showStatus('오프라인 준비 완료')
    setTimeout(() => showStatus(''), 6000)
  }

  function failed(error) {
    console.warn('오프라인 사용을 준비하지 못했습니다.', error)
    if (!needsSetup || isControlled()) return
    serviceWorker.removeEventListener('controllerchange', onControllerChange)
    showStatus('오프라인 준비에 실패했습니다. 인터넷에 연결한 뒤 앱을 다시 열어 주세요.')
  }

  if (needsSetup) {
    showStatus('오프라인 사용 준비 중…')
    serviceWorker.addEventListener('controllerchange', onControllerChange)
  }

  serviceWorker.register(scriptURL, { updateViaCache: 'none' }).then(({ installing }) => {
    if (!needsSetup || !installing) return
    function checkInstallation() {
      if (installing.state === 'redundant' && !isControlled()) failed(new Error('서비스 워커 설치 실패'))
    }
    installing.addEventListener('statechange', checkInstallation)
    checkInstallation()
  }).catch(failed)
}
