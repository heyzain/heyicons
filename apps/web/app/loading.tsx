export default function Loading() {
  return (
    <main className="frame route-loading" aria-busy="true">
      <span className="route-pending" role="progressbar" aria-label="Loading page" />
      Loading&hellip;
    </main>
  )
}
