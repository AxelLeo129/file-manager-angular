import { Component, OnInit } from '@angular/core';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { Asset } from '../../models/interfaces/assets';
import { Folder } from '../../models/interfaces/folder';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { GeneralService } from '../../services/general.service';
import Swal from 'sweetalert2';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-admin-assets',
  imports: [
    AdminNavComponent,
    RouterModule,
    FontAwesomeModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DatePipe,
    SharedModalComponent,
    LoaderComponent,
    CommonModule
  ],
  templateUrl: './admin-assets.component.html',
  styleUrl: './admin-assets.component.scss'
})
export class AdminAssetsComponent implements OnInit {

  public isLoading = true;
  public assets: Asset[] = [];
  public folders: Folder[] = [];
  public filtro = '';
  public showModal = false;
  public modalTitle = 'Nuevo archivo';
  public fileToUpload: File | null = null;
  public editingAssetId: number | null = null;

  public total = 0;
  public currentPage = 1;
  public pageSize = 10;
  public selectedFolderId: number | null = null;

  public faPencil: IconDefinition = faPencil;
  public faTrash: IconDefinition = faTrash;

  public folderSuggestions: { id: number, name: string, fullPath: string }[] = [];
  public folderInput = '';

  public folderSuggestionsModal: { id: number, fullPath: string }[] = [];
  public folderInputModal = '';

  public form = new FormGroup({
    folderId: new FormControl<number | null>(null, Validators.required),
    file: new FormControl('', Validators.required)
  });

  constructor(
    private generalService: GeneralService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.getData();
    this.loadFolders();
  }

  searchFolders() {
    if (this.folderInput.trim().length < 2) {
      this.folderSuggestions = [];
      return;
    }

    this.generalService.get<{ id: number; name: string; fullPath: string }[]>(`/folders/all?search=${this.folderInput}`)
      .then(res => {
        this.folderSuggestions = res ?? [];
      });
  }

  onFolderModalInput(event: any) {
    let value = event.target.value;
    this.folderInputModal = value;
    if (value.trim().length < 2) {
      this.folderSuggestionsModal = [];
      return;
    }

    this.generalService.get<{ id: number, fullPath: string }[]>(`/folders/all?search=${value}`)
      .then(res => this.folderSuggestionsModal = res ?? []);
  }

  selectFolderModal(folder: { id: number, fullPath: string }) {
    this.folderInputModal = folder.fullPath;
    this.form.get('folderId')?.setValue(folder.id);
    this.folderSuggestionsModal = [];
  }

  selectFolder(folder: { id: number; fullPath: string }) {
    this.selectedFolderId = folder.id;
    this.folderInput = folder.fullPath;
    this.folderSuggestions = [];
    this.getData();
  }

  get totalPages(): number[] {
    const pages = Math.ceil(this.total / this.pageSize);
    return Array.from({ length: pages }, (_, i) => i + 1);
  }

  changePage(page: number) {
    if (page >= 1 && page <= Math.ceil(this.total / this.pageSize)) {
      this.currentPage = page;
      this.getData();
    }
  }

  getData() {
    const params = new URLSearchParams({
      page: this.currentPage.toString(),
      pageSize: this.pageSize.toString(),
      search: this.filtro.trim()
    });

    if (this.selectedFolderId) {
      params.append('folderId', this.selectedFolderId.toString());
    }

    this.isLoading = true;
    this.generalService.get<{ total: number; items: Asset[] }>(`/assets?${params.toString()}`).then((res) => {
      if (res) {
        this.assets = res.items;
        this.total = res.total;
      }
    }).finally(() => (this.isLoading = false));
  }

  loadFolders() {
    this.generalService.get<Folder[]>('/folders/all').then((res) => (this.folders = res ?? []));
  }

  openNew() {
    this.modalTitle = this.translate.instant('admin.assets.new');
    this.form.reset();
    this.folderInputModal = '';
    this.fileToUpload = null;
    this.editingAssetId = null;
    this.showModal = true;
  }

  editAsset(asset: Asset) {
    this.modalTitle = this.translate.instant('admin.assets.edit');

    this.generalService.get<{ id: number, fullPath: string }[]>(`/folders/all?search=${asset.folder}`).then(res => {
        const folder = res?.find(f => f.fullPath.endsWith(`/${asset.folder}`));
        if (folder) {
          this.folderInputModal = folder.fullPath;
          this.form.patchValue({ folderId: folder.id });
        } else {
          this.folderInputModal = '';
          this.form.patchValue({ folderId: null });
        }
      });

    this.editingAssetId = asset.id;
    this.fileToUpload = null;
    this.showModal = true;
  }


  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload = file;
      this.form.get('file')?.setValue(file.name);
    }
  }

  downloadAsset(assetId: number, fileName: string): void {
    this.isLoading = true;
    this.generalService
      .getBlob(`/assets/${assetId}/download`)
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .finally(() => (this.isLoading = false));
  }

  save() {
    if (!this.fileToUpload || !this.form.valid) return;

    this.isLoading = true;
    const formData = new FormData();
    formData.append('folderId', this.form.value.folderId!.toString());
    formData.append('file', this.fileToUpload);

    const request = this.editingAssetId
      ? this.generalService.putForm(`/assets`, this.editingAssetId.toString(), formData)
      : this.generalService.postForm('/assets/upload', formData);

    request
      .then(() => {
        this.getData();
        this.showModal = false;
      })
      .finally(() => (this.isLoading = false));
  }

  deleteAsset(asset: Asset) {
    Swal.fire({
      title: this.translate.instant('admin.assets.deleteConfirmTitle'),
      text: this.translate.instant('admin.assets.deleteConfirmText', { name: asset.fileName }),
      icon: 'warning',
      showCancelButton: true,
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      },
      confirmButtonText: this.translate.instant('admin.assets.deleteConfirmYes'),
      cancelButtonText: this.translate.instant('admin.assets.deleteConfirmNo')
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.generalService
          .delete(`/assets/${asset.id}`)
          .then(() => this.getData())
          .finally(() => (this.isLoading = false));
      }
    });
  }

}
