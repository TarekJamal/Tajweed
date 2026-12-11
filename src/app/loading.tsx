export default function Loading() {
  return (
    <div className="space-y-4" aria-label="جارٍ التحميل" role="status">
      <div className="skeleton h-10 w-2/3 rounded-2xl" />
      <div className="skeleton h-48 rounded-[2rem]" />
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-20 rounded-3xl" />
        ))}
      </div>
      <div className="skeleton h-72 rounded-3xl" />
      <span className="sr-only">جارٍ تحميل المحتوى…</span>
    </div>
  );
}
