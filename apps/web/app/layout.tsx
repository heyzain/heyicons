import './design/design.css'
import DesignShell from './design/DesignShell'
import { site } from './seo'
export const metadata = { metadataBase: new URL(site), applicationName: 'Heyicons', title: 'Heyicons' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" />
      </head>
      <body>
        <DesignShell>{children}</DesignShell>
      </body>
    </html>
  )
}
