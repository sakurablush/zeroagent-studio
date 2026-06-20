import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { getRouteFromHash, navigateTo } from '../../src/lib/appRoute'

describe('appRoute — guide subpage navigation', () => {
  beforeEach(() => {
    window.location.hash = ''
  })

  afterEach(() => {
    window.location.hash = ''
  })

  it('defaults to studio when hash is empty', () => {
    expect(getRouteFromHash()).toBe('studio')
  })

  it('detects guide route from hash', () => {
    window.location.hash = '#/guide'
    expect(getRouteFromHash()).toBe('guide')
  })

  it('navigateTo updates hash for guide and studio', () => {
    navigateTo('guide')
    expect(window.location.hash).toBe('#/guide')
    navigateTo('studio')
    expect(window.location.hash).toBe('#/')
  })

  it('skips hash update when already on target route', () => {
    window.location.hash = '#/guide'
    navigateTo('guide')
    expect(window.location.hash).toBe('#/guide')
  })
})
