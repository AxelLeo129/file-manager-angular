import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faChevronLeft, IconDefinition, faSignOutAlt, faUser, faBuilding, faGlobe, faFolder } from '@fortawesome/free-solid-svg-icons';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-admin-nav',
  imports: [RouterModule, FontAwesomeModule],
  templateUrl: './admin-nav.component.html',
  styleUrl: './admin-nav.component.scss'
})
export class AdminNavComponent {

  public faSignOutAlt: IconDefinition = faSignOutAlt;
  public faChevronLeft: IconDefinition = faChevronLeft;
  public faUser: IconDefinition = faUser;
  public faBuilding: IconDefinition = faBuilding;
  public faGlobe: IconDefinition = faGlobe;
  public faFolder: IconDefinition = faFolder;

  /**
    * Constructor del componente.
    * @param translate Servicio de traducción para cambiar el idioma de la aplicación.
    */
  constructor(public translate: TranslateService, private location: Location, private authService: AuthService, public router: Router) { }

  /**
   * Cambia el idioma de la aplicación según la opción seleccionada por el usuario.
   * @param event Evento de cambio en el elemento `<select>` del idioma.
   */
  cambiarIdiomaManual(lang: string) {
    if (lang !== this.translate.currentLang) {
      this.translate.use(lang);
    }
  }

  logout() {
    this.authService.logout();
  }

  get isNotInAdmin(): boolean {
    return this.router.url !== '/admin';
  }

  goBack() {
    this.location.back();
  }

}
