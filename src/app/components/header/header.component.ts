import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IconDefinition, faChevronLeft, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { Location } from '@angular/common';

/**
 * Componente de encabezado reutilizable que incluye icono de retroceso y selector de idioma.
 */
@Component({
  selector: 'app-header',
  imports: [FontAwesomeModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  public faSignOutAlt: IconDefinition = faSignOutAlt;
  public faChevronLeft: IconDefinition = faChevronLeft;

  /**
   * Constructor del componente.
   * @param translate Servicio de traducción que gestiona el idioma actual de la aplicación.
   */
  constructor(public translate: TranslateService, private location: Location, private authService: AuthService, private router: Router) { }

  /**
   * Cambia el idioma actual según la opción seleccionada por el usuario.
   * @param event Evento emitido por el `<select>` del idioma.
   */
  cambiarIdioma(event: Event) {
    const select = event.target as HTMLSelectElement;
    const lang = select.value;
    this.translate.use(lang);
  }

  get isNotInHome(): boolean {
    return this.router.url !== '/brands';
  }

  cambiarIdiomaManual(lang: string) {
    if (lang !== this.translate.currentLang) {
      this.translate.use(lang);
    }
  }

  logout() {
    this.authService.logout();
  }

  goBack() {
    this.location.back();
  }

}
