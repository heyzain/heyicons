import { Suspense } from 'react'
import { DesignIcons } from '../design/DesignIcons'
import { pageMetadata } from '../seo'

export const metadata = pageMetadata('/icons')
export default function Icons() {
  return <Suspense fallback={<main className="ds-shell py-12"><h1 className="ds-page-title">Icon library</h1></main>}><DesignIcons /></Suspense>
}
