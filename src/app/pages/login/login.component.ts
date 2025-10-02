import { Component } from '@angular/core';
import { NavComponent } from '../../components/nav/nav.component';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { GeneralService } from '../../services/general.service';
import { Router } from '@angular/router';
import { LoginResponse } from '../../models/interfaces/responses';
import Swal from 'sweetalert2';
import { LoaderComponent } from '../../components/loader/loader.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';

/**
 * Componente encargado del inicio de sesión y recuperación de contraseña.
 * Proporciona formularios para autenticación y envío de correos de recuperación.
 */
@Component({
  selector: 'app-login',
  imports: [NavComponent, LoaderComponent, TranslateModule, FormsModule, ReactiveFormsModule, SharedModalComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  public isLoading: boolean = false;
  public form!: FormGroup;
  public recoverForm!: FormGroup;
  private pattern: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  public showModal: boolean = false;

  /**
   * Constructor del componente.
   * @param translate Servicio de traducción para internacionalización.
   * @param generalService Servicio general para peticiones HTTP al backend.
   * @param router Servicio de enrutamiento para redirigir después del login.
   */
  constructor(private translate: TranslateService, private generalService: GeneralService, private router: Router, private authService: AuthService) {
    this.form = this.initForm();
    this.recoverForm = this.initRecoverForm();
  }

  /**
   * Inicializa el formulario de login con validaciones.
   * @returns FormGroup con campos `email` y `password`.
   */
  initForm(): FormGroup {
    return new FormGroup({
      email: new FormControl('', [Validators.required, Validators.pattern(this.pattern)]),
      password: new FormControl('', [Validators.required])
    });
  }

  /**
   * Inicializa el formulario para recuperación de contraseña.
   *
   * @returns FormGroup con campo `email`.
   */
  initRecoverForm(): FormGroup {
    return new FormGroup({
      email: new FormControl('', [Validators.required, Validators.pattern(this.pattern)])
    });
  }

  /**
   * Envía el correo electrónico ingresado para iniciar el proceso de recuperación de contraseña.
   * Muestra una alerta informando si el envío fue exitoso o fallido.
   */
  recorverPassword(): void {
    this.isLoading = true;
    this.generalService.post('/external/users/forgot-password', this.recoverForm.value).then(() => {
      Swal.fire({
        title: this.translate.instant('resetPassword.alert_title'),
        text: this.translate.instant('resetPassword.alert_text'),
        icon: 'success',
        customClass: {
          confirmButton: 'swal2-confirm custom',
          cancelButton: 'swal2-cancel custom'
        },
        confirmButtonText: 'Ok'
      });
      this.showModal = false;
    }).catch((err) => {
      Swal.fire({
        title: this.translate.instant('general.warning'),
        text: this.translate.instant(err.error.message || 'general.warning'),
        icon: 'warning',
        customClass: {
          confirmButton: 'swal2-confirm custom',
          cancelButton: 'swal2-cancel custom'
        },
        confirmButtonText: 'Ok'
      });
    }).finally(() => {
      this.isLoading = false;
    });
  }

  /**
   * Envía el formulario al backend para autenticar al usuario.
   * Si la autenticación es exitosa, guarda el token y redirige al panel de administrador.
   * Si falla, muestra una alerta de error.
   */
  login(): void {
    this.isLoading = true;

    const credentials = {
      email: this.form.value.email,
      password: this.form.value.password
    };

    this.generalService.post<LoginResponse, any>('/external/users/login', credentials).then((response: LoginResponse | undefined) => {
      if (response) {
        this.authService.setCountry(response.countries);
        this.authService.setToken(response.token);
        this.router.navigate(['/brands']);
      } else {
        this.showErrorAlert();
      }
    }).catch((err) => this.showErrorAlert(err)).finally(() => {
      this.isLoading = false;
    });
  }

  /**
   * Muestra un mensaje de error cuando las credenciales son incorrectas.
   */
  private showErrorAlert(err?: any): void {
    Swal.fire({
      title: this.translate.instant('login.errors.error_title'),
      text: this.translate.instant(err.error.message || 'login.errors.generic_error'),
      icon: 'warning',
      confirmButtonText: 'Ok',
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      }
    });
  }

}
