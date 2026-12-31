export function isiOS(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }

  return (
    ['iPad Simulator', 'iPhone Simulator', 'iPod Simulator', 'iPad', 'iPhone', 'iPod'].includes(
      navigator.platform,
    ) ||
    // iPad on iOS 13 detection
    (navigator.userAgent.includes('Mac') &&
      typeof document !== 'undefined' &&
      'ontouchend' in document)
  )
}
