/** Lo que /api/me dice de la persona con sesion. */
export interface ViewerData {
  id: string;
  email: string | null;
  isAdmin: boolean;
  /** Pro, enterprise, grants y admins: sin franja ni candados. */
  unlimited: boolean;
  /** Prompts abiertos hoy, o null si su plan no tiene tope. */
  used: number | null;
}
