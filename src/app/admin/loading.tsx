export default function AdminLoading() {
  return (
    <div className="space-y-5 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="h-8 w-52 rounded-lg bg-slate-200" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="h-5 w-40 rounded bg-slate-200" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-11 rounded-xl bg-slate-100" />
          <div className="h-11 rounded-xl bg-slate-100" />
        </div>
        <div className="h-24 rounded-xl bg-slate-100" />
        <div className="h-11 w-36 rounded-xl bg-slate-200" />
      </div>
      <div className="space-y-2">
        <div className="h-16 rounded-xl border border-slate-200 bg-white" />
        <div className="h-16 rounded-xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}
