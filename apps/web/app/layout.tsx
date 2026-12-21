import '@fontsource-variable/manrope'
import './globals.css'
import './site.css'
import Shell from './Shell'
import { site } from './seo'
export const metadata = { metadataBase: new URL(site), applicationName: 'Heyicons', title: 'Heyicons' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
