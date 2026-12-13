import CompareClient from "@/components/CompareClient";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/types/player";

export default async function ComparePage() {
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
    <CompareClient
      players={(data as Player[]) ?? []}
      isAuthenticated={Boolean(user)}
      errorMessage={error?.message ?? null}
    />
  );
}
