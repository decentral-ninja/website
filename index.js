Promise.all([
  import(`./src/es/event-driven-web-components-prototypes/src/FetchHtml.js?${Environment?.version || ''}`).then(module => ['c-fetch-html', module.default]),
  import(`./src/es/event-driven-web-components-prototypes/src/FetchCss.js?${Environment?.version || ''}`).then(module => ['c-fetch-css', module.default]),
  import(`./src/es/event-driven-web-components-prototypes/src/FetchModules.js?${Environment?.version || ''}`).then(module => ['c-fetch-modules', module.default]),
  import(`./src/es/event-driven-web-components-prototypes/src/controllers/Crypto.js?${Environment?.version || ''}`).then(module => ['c-crypto', module.default]),
  import(`./src/es/event-driven-web-components-prototypes/src/controllers/Storage.js?${Environment?.version || ''}`).then(module => ['c-storage', module.default]),
  import(`./src/es/event-driven-web-components-webtorrent/src/controllers/Ipfs.js?${Environment?.version || ''}`).then(module => ['c-ipfs', module.default]),
  import(`./src/es/event-driven-web-components-webtorrent/src/controllers/Webtorrent.js?${Environment?.version || ''}`).then(module => ['c-webtorrent', module.default]),
  import(`./src/es/event-driven-web-components-router/src/Router.js?${Environment?.version || ''}`).then(module => ['c-router', module.default])
]).then(elements => elements.forEach(element => {
  // don't define already existing customElements
  if (element && !customElements.get(element[0])) customElements.define(...element)
}))
// Iphone rotation zoom issue
// http://www.menucool.com/McMenu/prevent-page-content-zooming-on-mobile-orientation-change
if (/(iPad|iPhone|iPod)/g.test(navigator.userAgent) && self.addEventListener && document.querySelector) self.addEventListener('orientationchange', event => {
  const viewport = document.querySelector('meta[name=viewport]')
  if (viewport) {
    var content = viewport.getAttribute('content')
    viewport.setAttribute('content', content + ', maximum-scale=1.0')
    setTimeout(() => viewport.setAttribute('content', content), 90)
  }
}, false)
// PWA installed stuff
if (self.matchMedia('(display-mode: standalone)').matches || self.navigator.standalone === true) document.body.setAttribute('installed', '')
self.addEventListener('appinstalled', event => document.body.setAttribute('installed', ''), {once: true})
self.addEventListener('beforeinstallprompt', event => {
  const deferredPrompt = event
  document.body.setAttribute('installable', '')
  self.addEventListener('get-beforeinstallprompt-deferred-prompt', event => {
    if (typeof event.detail.resolve === 'function') return event.detail.resolve(deferredPrompt)
    this.dispatchEvent(new CustomEvent('beforeinstallprompt-deferred-prompt', {
      detail: {
        deferredPrompt
      },
      bubbles: true,
      cancelable: true,
      composed: true
    }))
  })
}, {once: true})
// live reload for `npm run serve`: live-server's injected inline script is blocked by the CSP (no 'unsafe-inline'), localhost only
if (self.Environment?.isTestingEnv) new WebSocket(`ws://${location.host}/ws`).addEventListener('message', event => (event.data === 'reload' || event.data === 'refreshcss') && location.reload())
