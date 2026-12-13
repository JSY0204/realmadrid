import { connection } from "next/server";
import { Suspense } from "react";
import PlayerDashboard from "@/components/PlayerDashboard";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/types/player";

async function PlayersSection() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("players")
    .select(
      "id, player, nation, pos, age, mp, starts, min, nineties, gls, ast, g_plus_a, g_minus_pk, pk, pk_att, crd_y, crd_r, gls_per_90, ast_per_90, g_plus_a_per_90, g_minus_pk_per_90, g_plus_a_minus_pk_per_90"
    )
    .order("g_plus_a", { ascending: false, nullsFirst: false });

  return (
    <PlayerDashboard
      players={(data as Player[]) ?? []}
      isAuthenticated={Boolean(user)}
      errorMessage={error?.message ?? null}
    />
  );
}

function HomeFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-[#001124]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#00529F] dark:border-[#003b75] dark:border-t-[#FEBE10]" />
      <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
        레알 마드리드 선수 데이터를 불러오는 중입니다...
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <PlayersSection />
    </Suspense>
  );
}
