export default function ProfileSkeleton({ label, charts = false }) {
  return (
    <div role="status" aria-busy="true" className="container mx-auto space-y-4 px-4 pt-10">
      <span className="sr-only">Loading {label}…</span>
      <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
        <div className="space-y-3 rounded-lg bg-white p-4 shadow">
          <div className="h-7 w-2/3 rounded bg-gray-200" />
          <div className="h-5 w-1/3 rounded bg-gray-200" />
        </div>
        <div className="space-y-3 rounded-lg bg-white p-4 shadow">
          {charts && <div className="h-48 rounded bg-gray-100" />}
          {[1, 2, 3, 4, 5, 6].map(row => (
            <div key={row} className="h-5 rounded bg-gray-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
