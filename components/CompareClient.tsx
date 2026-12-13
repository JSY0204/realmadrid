"use client";

import { useMemo, useState } from "react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import PositionBadge from "@/components/PositionBadge";
import SiteHeader from "@/components/SiteHeader";
import type { Player } from "@/types/player";

interface CompareClientProps {
  players: Player[];
  isAuthenticated: boolean;
  errorMessage?: string | null;
}

const COMPARE_METRICS: {
  label: string;
  key: keyof Player;
  decimals?: number;
}[] = [
  { label: "출전 경기", key: "mp" },
  { label: "선발", key: "starts" },
  { label: "출전 시간 (분)", key: "min" },
  { label: "득점", key: "gls" },
  { label: "도움", key: "ast" },
  { label: "공격포인트 (G+A)", key: "g_plus_a" },
  { label: "90분당 득점", key: "gls_per_90", decimals: 2 },
  { label: "90분당 도움", key: "ast_per_90", decimals: 2 },
  { label: "90분당 G+A", key: "g_plus_a_per_90", decimals: 2 },
];

function formatStat(val: unknown, decimals?: number) {
  if (val === null || val === undefined) return "-";
  if (typeof decimals === "number") return Number(val).toFixed(decimals);
  if (typeof val === "number") return val.toLocaleString();
  return String(val);
}

export default function CompareClient({
  players,
  isAuthenticated,
  errorMessage,
}: CompareClientProps) {
  const [playerAId, setPlayerAId] = useState<number>(players[0]?.id ?? 0);
  const [playerBId, setPlayerBId] = useState<number>(
    players[1]?.id ?? players[0]?.id ?? 0
  );

  const playerA = useMemo(
    () => players.find((p) => p.id === playerAId) ?? players[0],
    [players, playerAId]
  );
  const playerB = useMemo(
    () => players.find((p) => p.id === playerBId) ?? players[1] ?? players[0],
    [players, playerBId]
  );

  const radarData = useMemo(() => {
    if (!playerA || !playerB) return [];
    const maxOf = (key: keyof Player) =>
      Math.max(
        1,
        ...players.map((p) => Number(p[key] ?? 0))
      );

    const axes: { label: string; key: keyof Player }[] = [
      { label: "90분당 득점", key: "gls_per_90" },
      { label: "90분당 도움", key: "ast_per_90" },
      { label: "출전시간", key: "min" },
      { label: "선발", key: "starts" },
      { label: "공격포인트", key: "g_plus_a" },
    ];

    return axes.map(({ label, key }) => {
      const maxVal = maxOf(key);
      return {
        metric: label,
        [playerA.player]: Math.round((Number(playerA[key] ?? 0) / maxVal) * 100),
        [playerB.player]: Math.round((Number(playerB[key] ?? 0) / maxVal) * 100),
      };
    });
  }, [players, playerA, playerB]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#001124] dark:text-slate-100">
      <SiteHeader isAuthenticated={isAuthenticated} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-l-4 border-[#FEBE10] pl-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#00529F] dark:text-[#FEBE10]">
            Player Comparison
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            선수 1:1 기록 비교
          </h1>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
            데이터를 불러오는 중 오류가 발생했습니다: {errorMessage}
          </div>
        )}

        {players.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-[#003b75] dark:bg-[#001a35] dark:text-slate-400">
            {!isAuthenticated
              ? "인증된 사용자만 선수 데이터를 조회할 수 있습니다. (RLS 정책 적용 중)"
              : "비교할 선수 데이터가 없습니다."}
          </div>
        ) : (
          <>
            {/* 선수 선택 드롭다운 */}
            <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
                <label className="block text-xs font-bold text-[#00529F] dark:text-[#FEBE10]">
                  선수 A
                </label>
                <select
                  value={playerA?.id ?? ""}
                  onChange={(e) => setPlayerAId(Number(e.target.value))}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#00529F] focus:outline-none dark:border-[#003b75] dark:bg-[#002b5c] dark:text-white"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.player} ({p.pos ?? "-"})
                    </option>
                  ))}
                </select>
                {playerA && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <PositionBadge pos={playerA.pos} />
                    <span>{playerA.nation ?? "-"}</span>
                    <span>· {playerA.age != null ? `${playerA.age}세` : "-"}</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
                <label className="block text-xs font-bold text-[#00529F] dark:text-[#FEBE10]">
                  선수 B
                </label>
                <select
                  value={playerB?.id ?? ""}
                  onChange={(e) => setPlayerBId(Number(e.target.value))}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#00529F] focus:outline-none dark:border-[#003b75] dark:bg-[#002b5c] dark:text-white"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.player} ({p.pos ?? "-"})
                    </option>
                  ))}
                </select>
                {playerB && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <PositionBadge pos={playerB.pos} />
                    <span>{playerB.nation ?? "-"}</span>
                    <span>· {playerB.age != null ? `${playerB.age}세` : "-"}</span>
                  </div>
                )}
              </div>
            </section>

            {/* 레이더 차트 + 비교 표 */}
            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
                <h2 className="text-base font-bold text-[#00529F] dark:text-[#FEBE10]">
                  주요 지표 레이더 차트 (팀 내 최고 대비 %)
                </h2>
                <div className="mt-4 h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#cbd5e1" />
                      <PolarAngleAxis
                        dataKey="metric"
                        tick={{ fill: "#64748b", fontSize: 12 }}
                      />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                      {playerA && (
                        <Radar
                          name={playerA.player}
                          dataKey={playerA.player}
                          stroke="#00529F"
                          fill="#00529F"
                          fillOpacity={0.35}
                        />
                      )}
                      {playerB && (
                        <Radar
                          name={playerB.player}
                          dataKey={playerB.player}
                          stroke="#FEBE10"
                          fill="#FEBE10"
                          fillOpacity={0.35}
                        />
                      )}
                      <Legend />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-[#003b75]">
                    <thead className="bg-slate-100/80 text-xs font-semibold text-slate-700 dark:bg-[#002b5c] dark:text-slate-200">
                      <tr>
                        <th className="px-4 py-3 text-right">
                          {playerA?.player ?? "-"}
                        </th>
                        <th className="px-4 py-3 text-center">항목</th>
                        <th className="px-4 py-3 text-left">
                          {playerB?.player ?? "-"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#003b75]">
                      {COMPARE_METRICS.map(({ label, key, decimals }) => {
                        const valA = playerA?.[key];
                        const valB = playerB?.[key];
                        const numA = valA != null ? Number(valA) : null;
                        const numB = valB != null ? Number(valB) : null;
                        const aWins =
                          numA != null && numB != null && numA > numB;
                        const bWins =
                          numA != null && numB != null && numB > numA;

                        return (
                          <tr key={key}>
                            <td
                              className={`px-4 py-3 text-right tabular-nums ${
                                aWins
                                  ? "font-extrabold text-[#d49b00] dark:text-[#FEBE10]"
                                  : "font-medium text-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {formatStat(valA, decimals)}
                            </td>
                            <td className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {label}
                            </td>
                            <td
                              className={`px-4 py-3 text-left tabular-nums ${
                                bWins
                                  ? "font-extrabold text-[#d49b00] dark:text-[#FEBE10]"
                                  : "font-medium text-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {formatStat(valB, decimals)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
