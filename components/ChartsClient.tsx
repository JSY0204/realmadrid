"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import SiteHeader from "@/components/SiteHeader";
import type { Player } from "@/types/player";

interface ChartsClientProps {
  players: Player[];
  isAuthenticated: boolean;
  errorMessage?: string | null;
}

const DONUT_COLORS: Record<string, string> = {
  FW: "#e11d48",
  MF: "#10b981",
  DF: "#2563eb",
  GK: "#f59e0b",
};

export default function ChartsClient({
  players,
  isAuthenticated,
  errorMessage,
}: ChartsClientProps) {
  const top10Data = useMemo(() => {
    return [...players]
      .sort((a, b) => Number(b.g_plus_a ?? 0) - Number(a.g_plus_a ?? 0))
      .slice(0, 10)
      .map((p) => ({
        name: p.player,
        득점: p.gls ?? 0,
        도움: p.ast ?? 0,
      }));
  }, [players]);

  const scatterData = useMemo(() => {
    return players
      .filter((p) => p.min != null && p.g_plus_a != null)
      .map((p) => ({
        name: p.player,
        min: Number(p.min),
        g_plus_a: Number(p.g_plus_a),
      }));
  }, [players]);

  const donutData = useMemo(() => {
    const totals: Record<string, number> = { FW: 0, MF: 0, DF: 0, GK: 0 };
    for (const p of players) {
      const primary = (p.pos ?? "").toUpperCase().split(/[\s,]+/)[0];
      if (primary in totals) {
        totals[primary] += Number(p.gls ?? 0);
      }
    }
    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0);
  }, [players]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#001124] dark:text-slate-100">
      <SiteHeader isAuthenticated={isAuthenticated} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-l-4 border-[#FEBE10] pl-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#00529F] dark:text-[#FEBE10]">
            Analytics &amp; Visualizations
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            팀 기록 시각화 차트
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
              : "표시할 차트 데이터가 없습니다."}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* 득점·도움 TOP 10 막대그래프 */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35] lg:col-span-2">
              <h2 className="text-base font-bold text-[#00529F] dark:text-[#FEBE10]">
                득점 · 도움 TOP 10
              </h2>
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={top10Data}
                    margin={{ top: 10, right: 20, left: 0, bottom: 25 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={32} />
                    <Bar dataKey="득점" fill="#00529F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="도움" fill="#FEBE10" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 출전시간 vs 공격포인트 산점도 */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
              <h2 className="text-base font-bold text-[#00529F] dark:text-[#FEBE10]">
                출전시간 vs 공격포인트 (G+A)
              </h2>
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      type="number"
                      dataKey="min"
                      name="출전시간"
                      unit="분"
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="g_plus_a"
                      name="공격포인트"
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <ZAxis dataKey="name" name="선수" />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3" }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const point = payload[0].payload as {
                          name: string;
                          min: number;
                          g_plus_a: number;
                        };
                        return (
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md dark:border-[#003b75] dark:bg-[#002b5c] dark:text-white">
                            <p className="font-bold text-[#00529F] dark:text-[#FEBE10]">
                              {point.name}
                            </p>
                            <p>출전시간: {point.min.toLocaleString()}분</p>
                            <p>공격포인트: {point.g_plus_a}</p>
                          </div>
                        );
                      }}
                    />
                    <Scatter name="선수" data={scatterData} fill="#00529F" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 포지션별 득점 비율 도넛 차트 */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#003b75] dark:bg-[#001a35]">
              <h2 className="text-base font-bold text-[#00529F] dark:text-[#FEBE10]">
                포지션별 득점 비율
              </h2>
              <div className="mt-4 h-80 w-full">
                {donutData.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-sm text-slate-400">
                    득점 데이터가 없습니다.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                        label={({ name, percent }) =>
                          `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                      >
                        {donutData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={DONUT_COLORS[entry.name] ?? "#64748b"}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
