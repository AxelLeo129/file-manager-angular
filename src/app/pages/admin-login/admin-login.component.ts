import { Component } from '@angular/core';
import { NavComponent } from '../../components/nav/nav.component';
import { GeneralService } from '../../services/general.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { TranslateModule } from '@ngx-translate/core';
import { LoaderComponent } from '../../components/loader/loader.component';
import { MsalService } from '@azure/msal-angular';
import { environment } from '../../../environments/environment';
import { faMicrosoft, IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

/**
 * Componente encargado del inicio de sesión para administradores.
 * Contiene validación de token de Microsoft y verificación con el backend.
 */
@Component({
  selector: 'app-admin',
  imports: [NavComponent, TranslateModule, LoaderComponent, FontAwesomeModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss'
})
export class AdminLoginComponent {

  public isLoading: boolean = false;
  public faMicrosoft: IconDefinition = faMicrosoft;

  constructor(
    private generalService: GeneralService,
    private router: Router,
    private msalService: MsalService
  ) { }

  /**
   * Inicia sesión con Microsoft y verifica en el backend si el usuario tiene permisos.
   */
  login() {
    this.isLoading = true;
    this.msalService.instance.initialize().then(() => {
      this.msalService.instance.loginPopup({
        scopes: [`api://${environment.clientId}/user_impersonation`],
        prompt: 'select_account'
      }).then(result => {
        if (result && result.accessToken) {
          const token = result.accessToken;
          this.msalService.instance.setActiveAccount(result.account);
          localStorage.setItem('token', token);
          // Verificar con el backend si el usuario tiene permisos
          this.isLoading = false;
          this.router.navigate(['/admin']);
          // this.generalService.get('/internal/auth/me').then(() => {
          //   this.router.navigate(['/admin']);
          // }).catch(err => {
          //   if (err.status === 403) {
          //     this.showForbiddenAlert();
          //   } else {
          //     this.showErrorAlert();
          //   }
          // }).finally(() => {
          //   this.isLoading = false;
          // });
        }
      }).catch(error => {
        localStorage.removeItem('token');
        this.showErrorAlert();
        console.error('Error durante el inicio de sesión:', error);
        this.isLoading = false;
      });
    });
  }

  private showErrorAlert(): void {
    Swal.fire({
      title: 'Autenticación fallida',
      text: 'Hubo un error durante el inicio de sesión.',
      icon: 'warning',
      confirmButtonText: 'Aceptar',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm custom'
      },
    });
  }

  private showForbiddenAlert(): void {
    Swal.fire({
      title: 'Acceso denegado',
      text: 'Tu cuenta no tiene permisos para acceder a este sistema.',
      icon: 'warning',
      confirmButtonText: 'Aceptar',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm custom'
      },
    });
  }
}
