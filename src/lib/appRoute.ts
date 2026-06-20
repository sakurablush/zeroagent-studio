export type AppRoute = 'studio' | 'guide'

export function getRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return hash === 'guide' ? 'guide' : 'studio'
}

export function navigateTo(route: AppRoute): void {
  const next = route === 'guide' ? '#/guide' : '#/'
  if (window.location.hash !== next) {
    window.location.hash = next
  }
}
