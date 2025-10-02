import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IconDefinition, faFolder, faFolderOpen } from '@fortawesome/free-solid-svg-icons';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GeneralService } from '../../services/general.service';
import { Folder } from '../../models/interfaces/folder';
import { LoaderComponent } from '../../components/loader/loader.component';
import { Brand } from '../../models/interfaces/brand';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-folders',
  imports: [HeaderComponent, FontAwesomeModule, CommonModule, RouterModule, LoaderComponent],
  templateUrl: './folders.component.html',
  styleUrl: './folders.component.scss'
})
export class FoldersComponent implements OnInit {

  public isLoading: boolean = true;
  public isLoading1: boolean = true;
  public brand = {} as Brand;
  public faFolder: IconDefinition = faFolder;
  public faFolderOpen: IconDefinition = faFolderOpen;
  public iconoActual: IconDefinition = this.faFolder;
  public brandId: string | null = null;
  public folders: Folder[] = [];
  public leftFolders: Folder[] = [];
  public rightFolders: Folder[] = [];
  public apiUrl: string = environment.serverBaseUrl;

  iconosMovil = [
    { icon: this.faFolder, label: 'Wallpaper', route: '/files-assets' },
    { icon: this.faFolder, label: 'Empaques', route: '/empaques' },
    { icon: this.faFolder, label: 'Stickers', route: '/stickers' },
    { icon: this.faFolder, label: 'Logos', route: '/logos' },
    { icon: this.faFolder, label: 'Otros', route: '/otros' },
  ];

  constructor(private route: ActivatedRoute, private generalService: GeneralService) { } // ✅ Inyección del ActivatedRoute

  ngOnInit(): void {
    this.brandId = this.route.snapshot.paramMap.get('id');
    this.getFolders();
    this.getBrand();
  }

  getFolders(): void {
    this.generalService.get<any>(`/folders?brandCountryId=${this.brandId}`).then((response) => {
      if (response) {
        this.folders = response.items;

        // Distribuir en columnas izquierda/derecha
        const mitad = Math.ceil(this.folders.length / 2);
        this.leftFolders = this.folders.slice(0, mitad);
        this.rightFolders = this.folders.slice(mitad);
      }
    }).finally(() => this.isLoading = false);
  }

  getBrand(): void {
    this.generalService.get<Brand>(`/brands/${this.brandId}`).then((response) => {
      if(response) {
        this.brand = response;
      }
    }).finally(() => this.isLoading1 = false);
  }

  folderOpen(i: number) {
    if (this.folders[i]) this.folders[i].icon = this.faFolderOpen;
  }

  folderClose(i: number) {
    if (this.folders[i]) this.folders[i].icon = this.faFolder;
  }
  folderOpenMovil(i: number) {
    this.iconosMovil[i].icon = this.faFolderOpen;
  }

  folderCloseMovil(i: number) {
    this.iconosMovil[i].icon = this.faFolder;
  }


}
