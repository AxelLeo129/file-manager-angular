import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, IconDefinition, faFolderOpen, faFileAlt } from '@fortawesome/free-solid-svg-icons';
import { GeneralService } from '../../services/general.service';
import { Asset } from '../../models/interfaces/assets';
import { ActivatedRoute } from '@angular/router';
import { LoaderComponent } from '../../components/loader/loader.component';
import { environment } from '../../../environments/environment';
import { Folder } from '../../models/interfaces/folder';

@Component({
  selector: 'app-files-assets',
  imports: [HeaderComponent, FontAwesomeModule, LoaderComponent],
  templateUrl: './files-assets.component.html',
  styleUrl: './files-assets.component.scss'
})
export class FilesAssetsComponent implements OnInit {

  public faDownload: IconDefinition = faDownload;
  public faFolderOpen: IconDefinition = faFolderOpen;
  public faFileAlt: IconDefinition = faFileAlt;
  public assets: Asset[] = [];
  public folderName: string = '...';
  private folderId: string = '';
  public isLoading: boolean = true;
  public isLoading1: boolean = true;
  public apiUrl: string = environment.serverBaseUrl;
  public subfolders: Folder[] = [];

  constructor(private generalService: GeneralService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.folderId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadFolderInfo();
    this.loadAssets();
  }

  isImage(fileName: string): boolean {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff'];
    return extension ? imageExtensions.includes(extension) : false;
  }

  loadFolderInfo(): void {
    this.generalService.get<any>(`/folders/${this.folderId}`).then(res => {
      if (res) {
        this.folderName = res.name;
        this.subfolders = res.children ?? [];
      }
    }).finally(() => this.isLoading = false);
  }

  goToSubfolder(folderId: number): void {
    this.isLoading = true;
    this.isLoading1 = true;
    this.folderId = folderId.toString();
    this.loadFolderInfo();
    this.loadAssets();
  }

  loadAssets(): void {
    this.generalService.get<{items: Asset[]}>(`/assets?folderId=${this.folderId}`).then(res => {
      if (res) this.assets = res.items;
    }).finally(() => this.isLoading1 = false);
  }

  downloadAsset(assetId: number, fileName: string): void {
    this.isLoading = true;
    this.generalService.getBlob(`/assets/${assetId}/download`).then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    }).finally(() => this.isLoading = false);
  }

}
