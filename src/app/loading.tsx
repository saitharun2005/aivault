// Skeleton shown while a page loads.
export default function Loading() {
  return (
    <div className="pt-10" aria-label="Loading" role="status">
      <div className="h-12 w-2/3 animate-pulse rounded-card bg-primary/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-card bg-primary/10" />)}
      </div>
    </div>
  );
}
