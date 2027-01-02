import { DesignHome } from './design/DesignHome'
import { pageMetadata, site } from './seo'
export const metadata = {
  ...pageMetadata('/'),
  verification: { google: 'PGAK_ncQ7EvPBszqYD5YNNVVLRr4uRnqMaJ30gUU0gc' },
}
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Heyicons',
            url: site + '/',
            inLanguage: 'en',
            description: metadata.description,
          }),
        }}
      />
      <DesignHome />
    </>
  )
}
