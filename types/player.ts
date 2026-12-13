export interface Player {
  id: number;
  player: string;
  nation: string | null;
  pos: string | null;
  age: number | null;
  mp: number | null;
  starts: number | null;
  min: number | null;
  nineties: number | null;
  gls: number | null;
  ast: number | null;
  g_plus_a: number | null;
  g_minus_pk: number | null;
  pk: number | null;
  pk_att: number | null;
  crd_y: number | null;
  crd_r: number | null;
  gls_per_90: number | null;
  ast_per_90: number | null;
  g_plus_a_per_90: number | null;
  g_minus_pk_per_90: number | null;
  g_plus_a_minus_pk_per_90: number | null;
}
