/**
 * Interfaz que representa una marca dentro del sistema.
 * Utilizada para operaciones de lectura y escritura de datos de marcas.
 */
export interface Brand {
  id: number;
  name: string;
  logoUrl: string;
  coverUrl: string;
  isActive: boolean;
  countriesIds: number[]
}
