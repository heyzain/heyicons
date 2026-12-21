import Loading from '../loading'
import { Suspense } from 'react'
import Browser from './Browser'
export const metadata = { title: 'Icon library' }
export default function Icons() {
  return (
    <Suspense fallback={<Loading />}>
      <Browser />
    </Suspense>
  )
}
