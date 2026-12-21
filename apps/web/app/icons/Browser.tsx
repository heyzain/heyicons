'use client'
import { useSearchParams } from 'next/navigation'
import Link from '../SiteLink'
import { ArrowRightIcon } from '@heyicons/react'
import Gallery from '../Gallery'
export default function Browser() {
  const category = useSearchParams().get('category') || ''
  return <IconGrid category={category} />
}
export function IconGrid({ category }: { category: string }) {
  return (
    <Gallery
      setupLink={
        <Link className="install" href="/docs">
          React setup <ArrowRightIcon size={17} />
        </Link>
      }
      key={category}
      initialCategory={category}
    />
  )
}
