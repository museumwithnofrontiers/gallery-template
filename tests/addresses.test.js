import { describe, expect, it } from 'vitest'
import { findHandBuiltAddresses } from '@museumwnf/viewer-core/testing'

// inventory-app ADR 009: every address comes from one builder (viewer-core's
// siteAddress, a route through the router); none is written by hand in this
// site's source. A comment may show one.
describe('addresses', () => {
  it('builds no address by hand', () => {
    const sources = import.meta.glob('../src/**/*.{js,vue}', { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources).length).toBeGreaterThan(0)
    expect(findHandBuiltAddresses(sources)).toEqual([])
  })
})
