"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import WelcomeCelebration from "@/components/WelcomeCelebration";
import { createClient } from "@/lib/supabase/client";

interface SiteHeaderProps {
  isAuthenticated?: boolean;
}

export default function SiteHeader({ isAuthenticated }: SiteHeaderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLoggedIn = Boolean(user) || Boolean(isAuthenticated && user !== null);
  const avatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined);
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email ||
    "Madridista";

  useEffect(() => {
    const saved = localStorage.getItem("rm-dark-mode");
    const isDark = saved === "true";
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("rm-dark-mode", String(next));
    document.documentElement.classList.toggle("dark", next);
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setAuthError(error.message);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    router.refresh();
  };

  return (
    <>
      <Suspense fallback={null}>
        <WelcomeCelebration />
      </Suspense>

      <header className="border-b border-slate-200 bg-white transition-colors dark:border-[#003b75] dark:bg-[#001a35]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="flex items-center gap-3 transition-opacity hover:opacity-85"
            >
              <Image
                src="/realmadrid-logo.png"
                alt="Real Madrid Logo"
                width={48}
                height={48}
                className="h-12 w-auto object-contain"
                priority
              />
              <span className="text-base font-bold tracking-tight text-[#00529F] dark:text-[#FEBE10] sm:text-xl">
                Real Madrid First Team Stats 2026-27
              </span>
            </Link>
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-700 dark:text-slate-200 sm:gap-5">
            <Link
              href="/"
              className="transition-colors hover:text-[#00529F] dark:hover:text-[#FEBE10]"
            >
              홈
            </Link>
            <Link
              href="/#players"
              className="transition-colors hover:text-[#00529F] dark:hover:text-[#FEBE10]"
            >
              선수 목록
            </Link>
            <Link
              href="/#rankings"
              className="transition-colors hover:text-[#00529F] dark:hover:text-[#FEBE10]"
            >
              기록 순위
            </Link>
            <Link
              href="/compare"
              className="transition-colors hover:text-[#00529F] dark:hover:text-[#FEBE10]"
            >
              선수 비교
            </Link>
            <Link
              href="/charts"
              className="transition-colors hover:text-[#00529F] dark:hover:text-[#FEBE10]"
            >
              차트
            </Link>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="다크 모드 전환"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-[#FEBE10]/40 dark:bg-[#002b5c] dark:text-[#FEBE10] dark:hover:bg-[#003670]"
            >
              {darkMode ? "☀ 라이트" : "🌙 다크"}
            </button>

            {isLoggedIn ? (
              <div className="group relative">
                <button
                  type="button"
                  aria-label="사용자 프로필"
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-[#FEBE10] bg-[#00529F] text-xs font-bold text-white shadow-sm"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    displayName.slice(0, 1).toUpperCase()
                  )}
                </button>

                <div className="invisible absolute right-0 top-full z-40 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  <div className="w-48 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-[#003b75] dark:bg-[#001a35]">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {user.email}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2.5 w-full rounded-lg bg-slate-100 px-3 py-1.5 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:bg-[#002b5c] dark:text-rose-400 dark:hover:bg-rose-950/50"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setShowLoginModal(true);
                }}
                className="rounded-lg bg-[#00529F] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#003f7a] dark:bg-[#FEBE10] dark:text-slate-900 dark:hover:bg-[#e5aa00]"
              >
                로그인
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Google 로그인 팝업 모달 */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-xs"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-[#003b75] dark:bg-[#001a35]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              aria-label="닫기"
              className="absolute right-4 top-4 rounded-md px-2 py-1 text-sm text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#002b5c]"
            >
              ✕
            </button>

            <div className="flex flex-col items-center">
              <Image
                src="/realmadrid-logo.png"
                alt="Real Madrid Logo"
                width={64}
                height={64}
                className="h-16 w-auto object-contain"
              />
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#00529F] dark:text-[#FEBE10]">
                Real Madrid CF
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                로그인
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                Google 계정으로 간편하게 시작하세요.
              </p>
            </div>

            {authError && (
              <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-[#FEBE10] hover:bg-slate-50 disabled:opacity-50 dark:border-[#003b75] dark:bg-[#002b5c] dark:text-white dark:hover:border-[#FEBE10]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {loading ? "연결 중..." : "Google로 로그인"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
