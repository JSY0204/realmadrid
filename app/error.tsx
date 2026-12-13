"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          Error
        </p>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          데이터를 불러오지 못했습니다
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {error.message || "일시적인 오류가 발생했습니다. 다시 시도해 주세요."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-lg bg-[#00529F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#003f7a]"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
