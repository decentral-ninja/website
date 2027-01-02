/* global self */
/* global location */
/* global Sanitizer */
/* global Document */

const currentScriptUrl = new URL(document.currentScript.src)
const keepAlive = 432000000 // 1 day = 86400000,

// @ts-ignore
self.Environment = {
  isTestingEnv: location.hostname === 'localhost',
  language: currentScriptUrl.searchParams.get('language') || document.documentElement.getAttribute('lang') || navigator.language || 'en',
  stage: currentScriptUrl.searchParams.get('stage') || document.documentElement.getAttribute('stage') || '',
  version: `version=${currentScriptUrl.searchParams.get('version') || document.documentElement.getAttribute('version') || '6.0.17'}`, // https://semver.org/
  roomNamePrefix: 'chat-',
  updateNotificationsAfter: 7000,
  updateProviderPerformanceAfter: 120000,
  opfsMobileQuota: 1024 ** 3 * 50, // 1GB * 50
  opfsDesktopQuota: 1024 ** 3 * 500, // 1GB * 500
  keepAlive, // 1 day = 86400000,
  notificationPublicKey: 'BDky-QCE7l597P075T4kcg9ctjpR2h2RLmP8gnKWSkWlB_iJCIwK9Pny6W2GEkaFSq--ugcorrDVO_Bf9HuAQes', // vapidkeys.com publicKey
  providers: [{
    name: 'websocket',
    url: 'wss://heroku.decentral.ninja'
  },
  {
    name: 'websocket',
    url: 'wss://websocket.peerweb.site'
  },
  {
    name: 'websocket',
    url: 'wss://websocket-two.peerweb.site'
  },
  {
    name: 'webrtc',
    url: 'wss://webrtc.peerweb.site'
  },
  {
    name: 'webrtc',
    url: 'wss://webrtc-two.peerweb.site'
  },
  {
    name: 'webrtc',
    url: 'wss://webrtc-trystero.ninja'
  }],
  providerQuery: `websocket-url=wss%3A%2F%2Fheroku.decentral.ninja%2F%3Fkeep-alive%3D${keepAlive || 86400000}%2Cwss%3A%2F%2Fwebsocket.peerweb.site%2F%3Fkeep-alive%3D${keepAlive || 86400000}%2Cwss%3A%2F%2Fwebsocket-two.peerweb.site%2F%3Fkeep-alive%3D${keepAlive || 86400000}&webrtc-url=wss%3A%2F%2Fwebrtc-two.peerweb.site%2Cwss%3A%2F%2Fwebrtc.peerweb.site${(location.pathname.includes('/ipfs/') || location.pathname.includes('.ipfs.')) ? '%2Cwss%3A%2F%2Fwebrtc-trystero.ninja' : ''}`, // preset provider query to connect to certain providers when user opens a new room. format analog src/es/components/pages/Index.js:L24
  trackers: [
    'wss://tracker.peerweb.site',
    'wss://tracker.openwebtorrent.com:443/announce',
    'wss://tracker.webtorrent.dev'
  ],
  jitsis: [
    'https://meet.mgrs.dev',
    'https://meet.hostpoint.ch'
  ],
  ipfsGateways: [],
  // !!! KEEP THIS IN SYNC WITH ServiceWorker.js !!!
  // used for hard replace of domain host
  replaceHosts: [{
    hostname: 'the-decentral-web.herokuapp.com',
    pattern: '/the-decentral-web\.herokuapp\.com/', // eslint-disable-line
    replacement: 'heroku.decentral.ninja',
    idPattern: 'p_the-decentral-web-herokuapp-com', // used at molecules/Provider.js setActive L:617
    idReplacement: 'p_heroku-decentral-ninja'
  },
  {
    hostname: 'heroku.peerweb.site',
    pattern: '/heroku\.peerweb\.site/', // eslint-disable-line
    replacement: 'heroku.decentral.ninja',
    idPattern: 'p_heroku-peerweb-site', // used at molecules/Provider.js setActive L:617
    idReplacement: 'p_heroku-decentral-ninja'
  }],
  alternativeWebsiteHosts: ['https://decentralninja.app.runonflux.io/', 'https://decentralninja_8080.app.runonflux.io'],
  timestampNamespace: 't_',
  providerNamespace: 'p_',
  awarenessEventListenerDelay: 1000, // the delay to react on events like 'yjs-users' or 'yjs-providers'
  /**
   * Get custom mobile breakpoint
   * @param {{constructor?: string, tagName?: string, namespace?: string}} organism
   * @return {string}
   */
  mobileBreakpoint: ({ constructor, tagName, namespace } = {}) => {
    switch (true) {
      default:
        return '767px'
    }
  }
}

// react to the router and expose the active route for components globalEventTarget
document.addEventListener('pre-route', event => {
  self.Environment.activeRoute = event.detail.component
  self.Environment.router = event.target
})

/**
 * XSS Content Security Policy
 * NOTE: this function is copied from src/es/components/web-components-toolbox/src/es/helpers/Environment.js and can not be imported, since the createPolicy function must execute synchronous, otherwise the browser throws the policy error
 *
 * https://content-security-policy.com/examples/meta/
 * is enforced by: <meta http-equiv="Content-Security-Policy" content="require-trusted-types-for 'script'">
 *
 * Sink uses trusted type only: https://web.dev/articles/trusted-type
 * Avoid XSS attacks by sanitizing the html according to: https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS
 * and the target list: https://github.com/cure53/DOMPurify/blob/27e8496bcd689a16acc7d0bf7c88b933efad569a/demos/hooks-mentaljs-demo.html#L20
 * plus: https://stackoverflow.com/questions/6976053/xss-which-html-tags-and-attributes-can-trigger-javascript-events
 * stackoverflow citation and conclusion: "I didn't knew about those new attributes. I checked, and it seems that the only attributes that start with on are all Javascript event triggers. I will probably just remove all that match that pattern."
 * NOTE: script tags are already automatically escaped by modern browsers, so we only target <image, <img starting tags and "javascript:"
 *
 * @static
 * @param {string} html
 * @return {string}
 */
if (typeof self.trustedTypes?.createPolicy === 'function' && !self.trustedTypes.defaultPolicy && document.querySelector('meta[http-equiv=Content-Security-Policy][content*=require-trusted-types-for]')) {
  const sanitizer = typeof Sanitizer === 'function'
    ? new Sanitizer({}) // make a custom sanitizer which removes all XSS
    : null
  self.trustedTypes.createPolicy('default', {
    // first sanitize tags eg.: <img src="xyz" onload=alert('XSS')>, <img src="xyz" onmouseover=alert('XSS')>, <image/src/onerror=alert('XSS')>, etc.
    // second sanitize tags eg.: <a href="javascript:alert(document.location);">XSS</a>, <form action="javascript:alert(document.location);"><input type="submit" /></form>, etc.
    // complex look ahead: (?:=[\t\n\f\r ]*(?:"[^"]*"|'[^']*')|=(?![\t\n\f\r ]*["'])|[^>=])* to fix what a selector like [^>]* would not catch: <img src='x>yz' onerror=alert('XSS')>
    createHTML: sanitizer && typeof Document.parseHTML === 'function'
      ? string => Document.parseHTML(string, { sanitizer }).body.innerHTML
      : string => string.replace(/<[a-zA-Z][a-zA-Z0-9._-]*(?=(?:=[\t\n\f\r ]*(?:"[^"]*"|'[^']*')|=(?![\t\n\f\r ]*["'])|[^>=])*(?:(\bon[a-z]{2,}|\bsrcdoc)\s*=|(?:href|src|action|formaction|poster|data|xlink:href|values|to|from|by)\s*=\s*["']?([^"'<>]*)(?::|&colon;?|&#(?:x0*3a|0*58);?)))(?:=[\t\n\f\r ]*(?:"[^"]*"|'[^']*')|=(?![\t\n\f\r ]*["'])|[^>=])*>/gi, (match, captureAttributeName, captureAttributeValue) => {
        // the regex above does select only <node... elements. then looks for:
        // 1. any attribute name starting with "on" + two alphabetic characters eg. "oner"
        // 2. any attribute name called href, src, action, formaction, poster or data with a value containing colon ":", these are the known possible javascript as attribute value execution sinks (not value is going to be html parsed and entities like &#115; = "s" or &Tab; = "" need to be accounted for)
        // remove all 1. on... attribute containing nodes
        if (captureAttributeName) return ''
        if (captureAttributeValue !== undefined) {
          const cleanedMatch = match.replace(/[\u0000-\u0020]/g, '') // eslint-disable-line
          // remove all 2. by testing all attribute values for javascript, vbscript, data and any decimal and hexadecimal html entity
          if (/(javascript|vbscript|data|&(?:#[0-9]{1,7}|#x[0-9a-f]{1,6}))([^"'<>]*)(?::|&colon;?|&#(?:x0*3a|0*58);?)/i.test(cleanedMatch)) return ''
          // remove all 2. by testing for strings javascript, vbscript and data obfuscated with named html entities eg.: &tab; <a href="j&Tab;avascript:alert(1)"> , j&notanentity;avascript: , etc.
          if (/(?:(?:j(&[A-Za-z][A-Za-z0-9]{1,31};?)*a(&[A-Za-z][A-Za-z0-9]{1,31};?)*v(&[A-Za-z][A-Za-z0-9]{1,31};?)*a.*|v(&[A-Za-z][A-Za-z0-9]{1,31};?)*b(&[A-Za-z][A-Za-z0-9]{1,31};?)*)s(&[A-Za-z][A-Za-z0-9]{1,31};?)*c(&[A-Za-z][A-Za-z0-9]{1,31};?)*r(&[A-Za-z][A-Za-z0-9]{1,31};?)*i(&[A-Za-z][A-Za-z0-9]{1,31};?)*p(&[A-Za-z][A-Za-z0-9]{1,31};?)*t|d(&[A-Za-z][A-Za-z0-9]{1,31};?)*a(&[A-Za-z][A-Za-z0-9]{1,31};?)*t(&[A-Za-z][A-Za-z0-9]{1,31};?)*a(&[A-Za-z][A-Za-z0-9]{1,31};?)*)([^"'<>]*)(?::|&colon;?|&#(?:x0*3a|0*58);?)/i.test(cleanedMatch)) return ''
        }
        return match
      }),
    createScriptURL: string => string, // unsafe but including webworker's, service workers, etc. is okay
    createScript: string => string // unsafe but eval at css templates is okay
  })
}
