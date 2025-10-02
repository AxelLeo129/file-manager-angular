import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private router: Router) {}

  /** Guarda el token en localStorage */
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  setCountry(countryId: any): void {
    localStorage.setItem('countryId', JSON.stringify(countryId));
  }

  /** Retorna el token o null */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** Verifica si el usuario está autenticado */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /** Elimina el token y redirige al login */
  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/']);
  }
}
