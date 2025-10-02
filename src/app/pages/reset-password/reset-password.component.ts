import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { GeneralService } from '../../services/general.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LoaderComponent } from '../../components/loader/loader.component';
import { NavComponent } from '../../components/nav/nav.component';

/**
 * Componente encargado de gestionar el restablecimiento de contraseña.
 * Utiliza un token recibido por URL para enviar la nueva contraseña al servidor.
 */
@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  imports: [FormsModule, ReactiveFormsModule, TranslateModule, LoaderComponent, NavComponent],
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {

  public form!: FormGroup;
  token!: string;
  isLoading = false;

  /**
   * Constructor del componente.
   *
   * @param route Servicio de ruta activada para obtener parámetros de la URL.
   * @param router Servicio de enrutamiento para redirigir al usuario.
   * @param generalService Servicio general para realizar peticiones HTTP.
   * @param translate Servicio de traducción para internacionalización.
   */
  constructor(private route: ActivatedRoute, private router: Router, private generalService: GeneralService, private translate: TranslateService) {}

  /**
   * Inicializa el componente obteniendo el token de la URL
   * y configurando el formulario de restablecimiento.
   */
  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.form = this.initForm();
  }

  /**
   * Validador personalizado que compara los valores de los campos
   * `password` y `confirmPassword`.
   *
   * @param group Grupo de controles del formulario.
   * @returns Un objeto con el error `passwordMismatch` si no coinciden, o `null` si son iguales.
   */
  passwordsMatchValidator(group: AbstractControl): { [key: string]: any } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Inicializa el formulario reactivo con validadores.
   *
   * @returns Un objeto `FormGroup` con los controles `password` y `confirmPassword`.
   */
  initForm(): FormGroup {
    return new FormGroup({
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      confirmPassword: new FormControl('', [Validators.required, Validators.minLength(6)])
    }, this.passwordsMatchValidator);
  }

  /**
   * Envía la nueva contraseña al servidor para completar el proceso
   * de restablecimiento. Muestra alertas según el resultado.
   */
  resetPassword(): void {
    this.isLoading = true;
    const payload = {
      token: this.token,
      newPassword: this.form.value.password
    };

    this.generalService.post('/external/users/reset-password', payload).then(() => {
        Swal.fire({
          icon: 'success',
          title: this.translate.instant('resetPassword.alert_title2'),
          text: this.translate.instant('resetPassword.alert_text2'),
          confirmButtonText: 'Ok',
          customClass: {
            confirmButton: 'swal2-confirm custom',
            cancelButton: 'swal2-cancel custom'
          }
        });
        this.router.navigate(['/login']);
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
      }).finally(() => this.isLoading = false);
  }

}
