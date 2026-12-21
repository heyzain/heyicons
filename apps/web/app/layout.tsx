import '@fontsource-variable/manrope'
import './globals.css'
import './site.css'
import Shell from './Shell'
export const metadata = {
  title: { default: 'Heyicons | Open-source React icons', template: '%s | Heyicons' },
  description: 'Explore 80 rounded icons in five matching styles for React and SVG.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
