import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { IconDefinition, faEarthAmericas, faCopyright, faFolderOpen, faFileArrowUp, faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-dashboard',
  imports: [RouterModule, AdminNavComponent, FontAwesomeModule, TranslateModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {

  public faEarthAmericas: IconDefinition = faEarthAmericas;
  public faCopyright: IconDefinition = faCopyright;
  public faFolderOpen: IconDefinition = faFolderOpen;
  public faFileArrowUp: IconDefinition = faFileArrowUp;
  public faUser: IconDefinition = faUser;

  constructor() { }

}
