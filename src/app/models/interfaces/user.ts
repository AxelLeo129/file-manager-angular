import { Country } from "./country";

/**
 * Representa un usuario externo en el sistema.
 */
export interface UserExternal {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  countries: Country[];
  active: boolean;
}
