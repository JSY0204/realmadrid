import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/types/player";

function formatVal(val: number | string | null | undefined, decimals?: number) {
  if (val === null || val === undefined) return "-";
  if (typeof decimals === "number") return Number(val).toFixed(decimals);
  if (typeof val === "number") return val.toLocaleString();
  return val;
}

function getTeamRank(
  players: Player[],
  targetId: number,
  key: keyof Pick<Player, "gls" | "ast" | "g_plus_a" | "min">
): string {
  const target = players.find((p) => p.id === targetId);
  if (!target || target[key] == null) return "-";
  const targetVal = Number(target[key]);
  const higherCount = players.filter(
    (p) => p[key] != null && Number(p[key]) > targetVal
  ).length;
  return `팀 내 ${higherCount + 1}위`;
}

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = Number(id);
  if (Number.isNaN(playerId)) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: allPlayers, error } = await supabase
    .from("players")
    .select(
      "id, player, nation, pos, age, mp, starts, min, nineties, gls, ast, g_plus_a, g_minus_pk, pk, pk_att, crd_y, crd_r, gls_per_90, ast_per_90, g_plus_a_per_90, g_minus_pk_per_90, g_plus_a_minus_pk_per_90"
    );

  const players = (allPlayers as Player[]) ?? [];
  const player = players.find((p) => p.id === playerId);

  if (!error && players.length > 0 && !player) {
    notFound();
  }

  const pkDisplay =
    player?.pk != null || player?.pk_att != null
      ? `${player?.pk ?? "-"} / ${player?.pk_att ?? "-"}`
      : "-";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 헤더 */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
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
              <span className="text-lg font-bold tracking-tight text-[#00529F] sm:text-xl">
                Real Madrid First Team Stats 2026-27
              </span>
            </Link>
          </div>

          <nav className="flex items-center gap-6 text-sm font-semibold text-slate-700">
            <Link href="/" className="transition-colors hover:text-[#00529F]">
              홈
            </Link>
            <Link
              href="/#players"
              className="transition-colors hover:text-[#00529F]"
            >
              선수 목록
            </Link>
            <Link
              href="/#rankings"
              className="transition-colors hover:text-[#00529F]"
            >
              기록 순위
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/#players"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#00529F] shadow-sm transition hover:bg-slate-50"
          >
            ← 목록으로
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            데이터를 불러오는 중 오류가 발생했습니다: {error.message}
          </div>
        )}

        {!player ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
            {!user
              ? "인증된 사용자만 선수 상세 데이터를 조회할 수 있습니다. (RLS 정책 적용 중)"
              : "선수 데이터를 찾을 수 없습니다."}
          </div>
        ) : (
          <>
            {/* 상단 선수 프로필 */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="border-l-4 border-[#FEBE10] pl-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#00529F]">
                  Player Profile
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {player.player}
                </h1>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                    국적: <strong className="text-slate-900">{player.nation ?? "-"}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#00529F]/10 px-3 py-1.5 font-medium text-[#00529F]">
                    포지션: <strong>{player.pos ?? "-"}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                    나이: <strong className="text-slate-900">{player.age != null ? `${player.age}세` : "-"}</strong>
                  </span>
                </div>
              </div>
            </section>

            {/* 기록 카드 섹션 */}
            <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* 출전 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-[#00529F]">출전</h2>
                  <span className="rounded-full bg-[#FEBE10]/20 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                    출전 시간 {getTeamRank(players, player.id, "min")}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-slate-500">출전 경기</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.mp)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">선발</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.starts)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">출전 시간</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {player.min != null ? `${player.min.toLocaleString()}분` : "-"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">90분 환산 경기 수</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.nineties, 1)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* 공격 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-[#00529F]">공격</h2>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#FEBE10]/20 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                      득점 {getTeamRank(players, player.id, "gls")}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      도움 {getTeamRank(players, player.id, "ast")}
                    </span>
                    <span className="rounded-full bg-[#00529F]/10 px-2.5 py-0.5 text-xs font-bold text-[#00529F]">
                      G+A {getTeamRank(players, player.id, "g_plus_a")}
                    </span>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">득점</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.gls)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">도움</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.ast)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">공격포인트</dt>
                    <dd className="mt-1 text-xl font-bold text-[#00529F]">
                      {formatVal(player.g_plus_a)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">PK 제외 득점</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.g_minus_pk)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">PK 성공/시도</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {pkDisplay}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* 90분당 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-[#00529F]">90분당</h2>
                  <span className="h-2 w-2 rounded-full bg-[#FEBE10]" />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">득점</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.gls_per_90, 2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">도움</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.ast_per_90, 2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">G+A</dt>
                    <dd className="mt-1 text-xl font-bold text-[#00529F]">
                      {formatVal(player.g_plus_a_per_90, 2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">PK 제외 득점</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.g_minus_pk_per_90, 2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">PK 제외 G+A</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatVal(player.g_plus_a_minus_pk_per_90, 2)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* 징계 */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-[#00529F]">징계</h2>
                  <span className="h-2 w-2 rounded-full bg-[#FEBE10]" />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-slate-500">경고</dt>
                    <dd className="mt-1 text-xl font-bold text-amber-500">
                      {formatVal(player.crd_y)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">퇴장</dt>
                    <dd className="mt-1 text-xl font-bold text-rose-600">
                      {formatVal(player.crd_r)}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
