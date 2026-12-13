"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import PositionBadge from "@/components/PositionBadge";
import SiteHeader from "@/components/SiteHeader";
import type { Player } from "@/types/player";

interface PlayerDashboardProps {
  players: Player[];
  isAuthenticated: boolean;
  errorMessage?: string | null;
}

type SortKey = keyof Pick<
  Player,
  | "player"
  | "nation"
  | "pos"
  | "age"
  | "mp"
  | "starts"
  | "min"
  | "gls"
  | "ast"
  | "g_plus_a"
  | "g_plus_a_per_90"
>;

const POSITIONS = ["ALL", "GK", "DF", "MF", "FW"] as const;

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frameId: number;
    const duration = 700;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return (
    <>
      {value.toLocaleString()}
      {suffix}
    </>
  );
}

export default function PlayerDashboard({
  players,
  isAuthenticated,
  errorMessage,
}: PlayerDashboardProps) {
  const [search, setSearch] = useState("");
  const [selectedPos, setSelectedPos] =
    useState<(typeof POSITIONS)[number]>("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("g_plus_a");
  const [sortAsc, setSortAsc] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "card">("table");

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return players
      .filter((p) => {
        const posTokens = (p.pos ?? "")
          .toUpperCase()
          .split(/[\s,]+/)
          .filter(Boolean);
        const matchesPos =
          selectedPos === "ALL" || posTokens.includes(selectedPos);
        const matchesQuery =
          !query || p.player.toLowerCase().includes(query);
        return matchesPos && matchesQuery;
      })
      .sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];
        if (valA == null && valB == null) return 0;
        if (valA == null) return 1;
        if (valB == null) return -1;
        if (typeof valA === "string" && typeof valB === "string") {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc
          ? Number(valA) - Number(valB)
          : Number(valB) - Number(valA);
      });
  }, [players, search, selectedPos, sortKey, sortAsc]);

  const summary = useMemo(() => {
    const totalGoals = players.reduce((acc, p) => acc + Number(p.gls || 0), 0);
    const totalAssists = players.reduce((acc, p) => acc + Number(p.ast || 0), 0);
    const topScorer =
      players.length > 0
        ? [...players].sort((a, b) => (b.gls ?? 0) - (a.gls ?? 0))[0]
        : null;
    return {
      count: players.length,
      totalGoals,
      totalAssists,
      topScorer,
    };
  }, [players]);

  const topRankings = useMemo(() => {
    const getTop5 = (key: "gls" | "ast" | "g_plus_a" | "min") =>
      [...players]
        .sort((a, b) => Number(b[key] ?? 0) - Number(a[key] ?? 0))
        .slice(0, 5);

    return [
      { title: "득점 TOP 5", unit: "골", key: "gls" as const, list: getTop5("gls") },
      { title: "도움 TOP 5", unit: "도움", key: "ast" as const, list: getTop5("ast") },
      {
        title: "공격포인트 TOP 5",
        unit: "G+A",
        key: "g_plus_a" as const,
        list: getTop5("g_plus_a"),
      },
      {
        title: "출전 시간 TOP 5",
        unit: "분",
        key: "min" as const,
        list: getTop5("min"),
      },
    ];
  }, [players]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === "player" || key === "nation" || key === "pos");
    }
  };

  const sortIndicator = (key: SortKey) => {
    if (sortKey !== key) return "";
    return sortAsc ? " ▲" : " ▼";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#001124] dark:text-slate-100">
      <SiteHeader isAuthenticated={isAuthenticated} />

      {/* 히어로 영역 */}
      <section className="border-b border-slate-200 bg-white transition-colors dark:border-[#003b75] dark:bg-[#001a35]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="border-l-4 border-[#FEBE10] pl-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#00529F] dark:text-[#FEBE10]">
              Real Madrid CF · 2026-27 Season
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              레알 마드리드 1군 선수단 기록실
            </h1>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
              2026-27 시즌 레알 마드리드 1군 선수들의 출전, 득점, 도움 및 90분당 공격포인트를 한눈에 확인하세요.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 요약 카드 4개 */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              전체 선수 수
            </p>
            <p className="mt-1 text-2xl font-bold text-[#00529F] dark:text-[#FEBE10]">
              <CountUp target={summary.count} suffix="명" />
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              팀 총 득점
            </p>
            <p className="mt-1 text-2xl font-bold text-[#00529F] dark:text-[#FEBE10]">
              <CountUp target={summary.totalGoals} />
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              팀 총 도움
            </p>
            <p className="mt-1 text-2xl font-bold text-[#00529F] dark:text-[#FEBE10]">
              <CountUp target={summary.totalAssists} />
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              최다 득점자
            </p>
            <p className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-white">
              {summary.topScorer ? (
                <>
                  {summary.topScorer.player}{" "}
                  <span className="text-[#FEBE10]">
                    ({summary.topScorer.gls ?? "-"})
                  </span>
                </>
              ) : (
                "-"
              )}
            </p>
          </div>
        </section>

        {/* TOP 5 섹션 */}
        <section id="rankings" className="mt-10">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            부문별 TOP 5
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topRankings.map((category) => (
              <div
                key={category.key}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#003b75]">
                  <h3 className="text-sm font-bold text-[#00529F] dark:text-[#FEBE10]">
                    {category.title}
                  </h3>
                  <span className="h-2 w-2 rounded-full bg-[#FEBE10]" />
                </div>
                {category.list.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    데이터가 없습니다.
                  </p>
                ) : (
                  <ol className="mt-3 space-y-2.5">
                    {category.list.map((p, idx) => (
                      <li
                        key={`${category.key}-${p.id ?? p.player}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              idx === 0
                                ? "bg-[#FEBE10] text-slate-900"
                                : "bg-slate-100 text-slate-600 dark:bg-[#002b5c] dark:text-slate-300"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <Link
                            href={`/players/${p.id}`}
                            className="truncate font-medium text-slate-800 transition-colors hover:text-[#00529F] hover:underline dark:text-slate-100 dark:hover:text-[#FEBE10]"
                          >
                            {p.player}
                          </Link>
                        </div>
                        <span className="ml-2 shrink-0 font-bold tabular-nums text-[#00529F] dark:text-[#FEBE10]">
                          {p[category.key] == null
                            ? "-"
                            : category.key === "min"
                              ? Number(p[category.key]).toLocaleString()
                              : p[category.key]}
                          <span className="ml-0.5 text-xs font-normal text-slate-400">
                            {p[category.key] == null ? "" : category.unit}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 필터, 검색 및 보기 전환 */}
        <section
          id="players"
          className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-wrap gap-2">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setSelectedPos(pos)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                  selectedPos === pos
                    ? "bg-[#00529F] text-white shadow-sm dark:bg-[#FEBE10] dark:text-slate-900"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-[#001a35] dark:text-slate-300 dark:ring-[#003b75] dark:hover:bg-[#002b5c]"
                }`}
              >
                {pos === "ALL" ? "전체" : pos}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#003b75] dark:bg-[#001a35]">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "table"
                    ? "bg-[#00529F] text-white dark:bg-[#FEBE10] dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                표 보기
              </button>
              <button
                type="button"
                onClick={() => setViewMode("card")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "card"
                    ? "bg-[#00529F] text-white dark:bg-[#FEBE10] dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                카드 보기
              </button>
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="선수 이름 검색..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00529F] focus:outline-none focus:ring-2 focus:ring-[#00529F]/20 dark:border-[#003b75] dark:bg-[#001a35] dark:text-white dark:focus:border-[#FEBE10] sm:w-64"
            />
          </div>
        </section>

        {/* 에러 배너 */}
        {errorMessage && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
            데이터를 불러오는 중 오류가 발생했습니다: {errorMessage}
          </div>
        )}

        {/* 전체 선수 표 또는 카드 보기 */}
        {viewMode === "table" ? (
          <section className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-[#003b75]">
                <thead className="bg-slate-100/80 text-xs font-semibold text-slate-700 dark:bg-[#002b5c] dark:text-slate-200">
                  <tr>
                    <th
                      onClick={() => handleSort("player")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-left hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      선수{sortIndicator("player")}
                    </th>
                    <th
                      onClick={() => handleSort("nation")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-left hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      국적{sortIndicator("nation")}
                    </th>
                    <th
                      onClick={() => handleSort("pos")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-left hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      포지션{sortIndicator("pos")}
                    </th>
                    <th
                      onClick={() => handleSort("age")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      나이{sortIndicator("age")}
                    </th>
                    <th
                      onClick={() => handleSort("mp")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      출전{sortIndicator("mp")}
                    </th>
                    <th
                      onClick={() => handleSort("starts")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      선발{sortIndicator("starts")}
                    </th>
                    <th
                      onClick={() => handleSort("min")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      출전시간{sortIndicator("min")}
                    </th>
                    <th
                      onClick={() => handleSort("gls")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      득점{sortIndicator("gls")}
                    </th>
                    <th
                      onClick={() => handleSort("ast")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      도움{sortIndicator("ast")}
                    </th>
                    <th
                      onClick={() => handleSort("g_plus_a")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      공격포인트{sortIndicator("g_plus_a")}
                    </th>
                    <th
                      onClick={() => handleSort("g_plus_a_per_90")}
                      className="cursor-pointer whitespace-nowrap px-4 py-3 text-right hover:text-[#00529F] dark:hover:text-[#FEBE10]"
                    >
                      90분당 G+A{sortIndicator("g_plus_a_per_90")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#003b75]">
                  {filteredPlayers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
                        className="px-4 py-12 text-center text-slate-500 dark:text-slate-400"
                      >
                        {!isAuthenticated
                          ? "인증된 사용자만 선수 데이터를 조회할 수 있습니다. (RLS 정책 적용 중)"
                          : "표시할 선수 데이터가 없습니다."}
                      </td>
                    </tr>
                  ) : (
                    filteredPlayers.map((p) => (
                      <tr
                        key={p.id ?? p.player}
                        className="transition-colors hover:bg-amber-50/40 dark:hover:bg-[#002b5c]/60"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          <Link
                            href={`/players/${p.id}`}
                            className="transition-colors hover:text-[#00529F] hover:underline dark:hover:text-[#FEBE10]"
                          >
                            {p.player}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                          {p.nation ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <PositionBadge pos={p.pos} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {p.age ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {p.mp ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {p.starts ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {p.min != null ? p.min.toLocaleString() : "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                          {p.gls ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                          {p.ast ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-bold tabular-nums text-[#00529F] dark:text-[#FEBE10]">
                          {p.g_plus_a ?? "-"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {p.g_plus_a_per_90 != null
                            ? Number(p.g_plus_a_per_90).toFixed(2)
                            : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlayers.length === 0 ? (
              <div className="col-span-full rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-[#003b75] dark:bg-[#001a35] dark:text-slate-400">
                {!isAuthenticated
                  ? "인증된 사용자만 선수 데이터를 조회할 수 있습니다. (RLS 정책 적용 중)"
                  : "표시할 선수 데이터가 없습니다."}
              </div>
            ) : (
              filteredPlayers.map((p) => (
                <Link
                  key={p.id ?? p.player}
                  href={`/players/${p.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#FEBE10] hover:shadow-md dark:border-[#003b75] dark:bg-[#001a35] dark:hover:border-[#FEBE10]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {p.player}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {p.nation ?? "-"} · {p.age != null ? `${p.age}세` : "-"}
                      </p>
                    </div>
                    <PositionBadge pos={p.pos} />
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-100 pt-3 text-center text-xs dark:border-[#003b75]">
                    <div>
                      <p className="text-slate-400">출전</p>
                      <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                        {p.mp ?? "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">득점</p>
                      <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                        {p.gls ?? "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">도움</p>
                      <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                        {p.ast ?? "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">G+A</p>
                      <p className="mt-0.5 font-bold text-[#00529F] dark:text-[#FEBE10]">
                        {p.g_plus_a ?? "-"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}
