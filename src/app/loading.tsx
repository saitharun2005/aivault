export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="pt-10">
      <div className="shimmer h-12 w-2/3 max-w-lg" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="shimmer h-72" />)}</div>
    </div>
  );
}
