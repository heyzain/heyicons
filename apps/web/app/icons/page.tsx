import { Suspense } from 'react'
import Browser, { IconGrid } from './Browser'
import { pageMetadata } from '../seo'
export const metadata = pageMetadata('/icons')
export default function Icons() {
  return (
    <Suspense fallback={<IconGrid category="" />}>
      <Browser />
    </Suspense>
  )
}
