/* global self */

const hexColorMap = new Map()
export const getHexColor = async (string) => {
  try {
    return hexColorMap.has(string)
      ? hexColorMap.get(string)
      : hexColorMap.set(string, `#${Array.from(new Uint8Array(await self.crypto.subtle.digest('SHA-256', new TextEncoder().encode(string)))).map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 6)}`).get(string)
  } catch (error) {
    return 'var(--color-secondary, var(--color, #ff0000))'
  }
}

export const jsonStringifyMapUrlReplacer = (key, value) => {
  if (value instanceof Map) {
    return {
      dataType: 'Map',
      value: Array.from(value)
    }
  }
  if (value instanceof URL) {
    return {
      dataType: 'URL',
      value: value.href
    }
  }
  return value
}

export const jsonParseMapUrlReviver = (key, value) => {
  if (typeof value === 'object' && value !== null) {
    if (value.dataType === 'Map') return new Map(value.value)
    if (value.dataType === 'URL') return new URL(value.value)
  }
  return value
}

let _isSafariMacIos
// detect safari, since safari can not send cryptoKey and ReadableStream to webWorker nor back... so we deactivate webWorker for all safari
export const isSafariMacIos = () => {
  if (_isSafariMacIos) return _isSafariMacIos
  const userAgent = navigator.userAgent
  const isSafari = /Safari/.test(userAgent) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(userAgent)
  const isMac = /Macintosh/.test(userAgent)
  const isIOS = /iPhone|iPad|iPod/.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) // iPadOS
  return (_isSafariMacIos = isSafari || isMac || isIOS)
}

// epoch fields (epoch, awarenessEpoch, localEpoch) are JSON strings from peers: a broken one gives 0 instead of throwing
export const parseEpoch = value => {
  try {
    return JSON.parse(value).epoch || 0
  } catch (error) {
    return 0
  }
}
