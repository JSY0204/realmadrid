export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 animate-pulse rounded-full bg-slate-200" />
            <div className="h-6 w-64 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="hidden gap-4 sm:flex">
            <div className="h-5 w-12 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-16 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-16 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#00529F]" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            레알 마드리드 선수 데이터를 불러오는 중입니다...
          </p>
        </div>
      </main>
    </div>
  );
}
