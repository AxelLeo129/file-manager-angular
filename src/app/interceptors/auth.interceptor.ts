import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const router = inject(Router);

  const isPublic = req.url.includes('/auth/login');

  const modifiedReq = !isPublic && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(modifiedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 || error.status === 403) {
        const isLoginEndpoint = req.url.includes('/external/users/login');
        if (!isLoginEndpoint) {
          localStorage.removeItem('token');
          router.navigate(['/']);
        }
      }
      return throwError(() => error);
    })
  );
};
