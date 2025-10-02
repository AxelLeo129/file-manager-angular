import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Folder } from '../../models/interfaces/folder';
import { Brand } from '../../models/interfaces/brand';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faFolderPlus, faMinusSquare, faPencil, faPlusSquare, faTrash, faFolder, faFolderOpen, faEllipsisV, faTriangleExclamation, faUpload, faFile } from '@fortawesome/free-solid-svg-icons';
import { GeneralService } from '../../services/general.service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { BrandCountry } from '../../models/interfaces/brand-countries';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-admin-folders',
  imports: [
    AdminNavComponent,
    RouterModule,
    FontAwesomeModule,
    SharedModalComponent,
    LoaderComponent,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    CommonModule,
    NgSelectModule
  ],
  templateUrl: './admin-folders.component.html',
  styleUrl: './admin-folders.component.scss'
})
export class AdminFoldersComponent implements OnInit, OnDestroy {

  public isLoading = true;
  public folders: any[] = [];

  public filtro = '';
  public showModal = false;
  public showModal1: boolean = false;
  public modalTitle = 'Nueva carpeta';
  public modalTitle1 = 'Nuevo archivo multimedia';

  public faPencil: IconDefinition = faPencil;
  public faTrash: IconDefinition = faTrash;
  public faFolderPlus: IconDefinition = faFolderPlus;
  public faPlusSquare: IconDefinition = faPlusSquare;
  public faMinusSquare: IconDefinition = faMinusSquare;
  public faFolder: IconDefinition = faFolder;
  public faFolderOpen: IconDefinition = faFolderOpen;
  public faEllipsisV: IconDefinition = faEllipsisV;
  public faExclamationTriangle: IconDefinition = faTriangleExclamation;

  public totalFolders: number = 0;
  public currentPage: number = 1;
  public pageSize: number = 15;
  public total: number = 0;

  public brandSearch = '';
  public brandSuggestions: Brand[] = [];
  public expandedFolders: Set<number> = new Set();

  public openedMenuId: number | null = null;
  public brandCountryId: number | null = null;
  public folderId: number | null = null;
  public folderName: string | null = null;

  public fileToUpload: File | null = null;
  public editingAssetId: number | null = null;
  public folderInputModal = '';
  public filePreviewUrl: string | null = null;
  public isImage: boolean = false;
  public faUpload: IconDefinition = faUpload;
  public faFile: IconDefinition = faFile;
  public folder: Array<string> = [];

  public assets: any[] = [];
  public apiUrl: string = environment.serverBaseUrl;
  public brand: BrandCountry = {
    brand: {
      id: 0,
      name: "",
      logoUrl: "",
      coverUrl: ""
    },
    countries: []
  };
  public brandId: string = "";
  public countries: { brandCountryId: number, countryName: string }[] = [];

  public form = new FormGroup({
    id: new FormControl(''),
    name: new FormControl('', [Validators.required]),
    brandId: new FormControl(''),
    parentFolderId: new FormControl(0),
    countryIds: new FormControl([]),
    replicate: new FormControl(false)
  });

  public form1 = new FormGroup({
    id: new FormControl<number | null>(null),
    file: new FormControl<any>(null, [Validators.required]),
    fileName: new FormControl(''),
    replicate: new FormControl(false),
    countryIds: new FormControl([]),
  });

  constructor(
    private generalService: GeneralService,
    private translate: TranslateService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.onDocumentClick, true);
  }

  isImageRender(fileName: string): boolean {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff'];
    return extension ? imageExtensions.includes(extension) : false;
  }

  editAsset(asset: any) {
    this.modalTitle1 = this.translate.instant('admin.assets.edit');
    this.editingAssetId = asset.id;
    this.form1.reset();

    this.form1.patchValue({
      id: asset.id,
      fileName: asset.name,
    });

    // Detectar si es imagen
    const fileExt = asset.fileName?.toLowerCase();
    this.isImage = fileExt?.endsWith('.jpg') || fileExt?.endsWith('.jpeg') || fileExt?.endsWith('.png') || fileExt?.endsWith('.webp');

    // Mostrar preview
    this.filePreviewUrl = this.apiUrl + asset.assetUrl;

    this.showModal1 = true;
  }

  deleteAsset(asset: any) {
    Swal.fire({
      title: this.translate.instant('admin.assets.deleteConfirmTitle'),
      text: this.translate.instant('admin.assets.deleteConfirmText', { name: asset.fileName }),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('admin.assets.deleteConfirmYes'),
      cancelButtonText: this.translate.instant('admin.assets.deleteConfirmNo'),
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.generalService.delete(`/assets/${asset.id}`)
          .then(() => this.getData())
          .catch((err) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('general.error'),
              text: err.error || 'Error al eliminar el archivo.',
              confirmButtonText: "Ok",
              customClass: {
                confirmButton: 'swal2-confirm custom'
              }
            });
          })
          .finally(() => this.isLoading = false);
      }
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      const maxFileSizeMB = 1000;
      const maxSizeBytes = maxFileSizeMB * 1024 * 1024;

      if (file.size > maxSizeBytes) {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text: this.translate.instant('admin.brands.modal.fileTooLarge', { max: maxFileSizeMB }),
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });

        // if (inputRef) inputRef.value = '';
        // this.form.get(field)?.reset();
        return;

      }

      this.fileToUpload = file;
      this.form1.get('file')?.setValue(file); // Guarda el objeto File

      // Verifica si es imagen
      this.isImage = file.type.startsWith('image/');
      if (this.isImage) {
        const reader = new FileReader();
        reader.onload = () => {
          this.filePreviewUrl = reader.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        this.filePreviewUrl = null;
      }
    }
  }

  removeFile() {
    this.fileToUpload = null;
    this.filePreviewUrl = null;
    this.isImage = false;
    this.form1.get('file')?.reset();
  }

  openNew1() {
    this.modalTitle1 = this.translate.instant('admin.assets.new');
    this.form1.reset();
    this.fileToUpload = null;
    this.editingAssetId = null;
    this.showModal1 = true;
  }

  toggleMenu(folderId: number): void {
    this.openedMenuId = this.openedMenuId === folderId ? null : folderId;
  }

  toggleFolder(folderId: number) {
    if (this.expandedFolders.has(folderId)) {
      this.expandedFolders.delete(folderId);
    } else {
      this.expandedFolders.add(folderId);
    }
  }

  isExpanded(folderId: number): boolean {
    return this.expandedFolders.has(folderId);
  }

  onDocumentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const isInsideMenu = target.closest('.folder-menu-container');
    if (!isInsideMenu) {
      this.openedMenuId = null;
    }
  };

  ngOnInit() {
    this.countries = JSON.parse(localStorage.getItem('countries') ?? '');
    document.addEventListener('click', this.onDocumentClick, true);
    this.route.queryParams.subscribe(params => {
      this.brandCountryId = params['brandCountryId'];
      this.brandId = params['brandId'];
      this.folderId = params['folderId'] ? +params['folderId'] : null;

      const storedFolders = localStorage.getItem('folder');
      this.folder = storedFolders ? JSON.parse(storedFolders) : [];

      const newFolderName = params['folderName'];

      if (newFolderName) {
        // Solo agregamos si no es el último ya en la pila
        const last = this.folder[this.folder.length - 1];
        if (last !== newFolderName) {
          // Si se regresa, elimina hasta coincidir
          const index = this.folder.indexOf(newFolderName);
          if (index !== -1) {
            this.folder = this.folder.slice(0, index + 1);
          } else {
            this.folder.push(newFolderName);
          }
        }
      } else {
        // Si no hay folderName, vaciar completamente
        this.folder = [];
      }

      localStorage.setItem('folder', JSON.stringify(this.folder));

      if (this.brandCountryId) {
        this.getData();
      }
    });

    this.form.get('replicate')?.valueChanges.subscribe((value) => {
      const isReplicating = !!value;
      const countryControl = this.form.get('countryIds');
      if (isReplicating) {
        countryControl?.addValidators(Validators.required);
      } else {
        countryControl?.clearValidators();
        countryControl?.setValue([]);
      }
      countryControl?.updateValueAndValidity();
    });

    this.form1.get('replicate')?.valueChanges.subscribe((value) => {
      const isReplicating = !!value;
      const countryControl = this.form1.get('countryIds');
      if (isReplicating) {
        countryControl?.addValidators(Validators.required);
      } else {
        countryControl?.clearValidators();
        countryControl?.setValue([]);
      }
      countryControl?.updateValueAndValidity();
    });
  }

  searchFolderAssets() {
    this.currentPage = 1;
    this.getData();
  }

  changePage(newPage: number) {
    this.currentPage = newPage;
    this.getData();
  }

  get totalPages(): number[] {
    const pages = Math.ceil(this.total / this.pageSize);
    return Array.from({ length: pages }, (_, i) => i + 1);
  }

  openNewSubfolder(parent: Folder) {
    this.modalTitle = `Nuevo subfolder para ${parent.name}`;
    this.form.reset();
    this.form.patchValue({
      brandId: parent.brand.id.toString(),
      parentFolderId: parent.id
    });
    this.form.get('parentFolderId')?.addValidators(Validators.required);
    this.form.get('brandId')?.disable();
    this.showModal = true;
  }

  cloneChildWithBrand(child: Folder, brand: Folder['brand']): Folder {
    return { ...child, brand };
  }

  getData() {
    this.isLoading = true;
    const params = new URLSearchParams({
      brandCountryId: this.brandCountryId ? this.brandCountryId.toString() : '',
      parentFolderId: this.folderId ? this.folderId.toString() : '',
      page: this.currentPage.toString(),
      pageSize: this.pageSize.toString(),
      search: this.filtro.trim()
    });

    this.generalService.get<{ total: number, items: any[] }>(`/folders?${params.toString()}`)
      .then(res => {
        if (res) {
          this.folders = res.items;
          this.total = res.total;
        }
      }).finally(() => this.isLoading = false);
  }

  openNew() {
    this.modalTitle = this.translate.instant('admin.folders.new');
    this.form.reset();
    this.form.get('brandId')?.removeValidators(Validators.required);
    this.form.get('parentFolderId')?.removeValidators(Validators.required);
    this.showModal = true;
  }

  editFolder(folder: Folder) {
    this.modalTitle = this.translate.instant('admin.folders.edit');
    this.form.patchValue({
      id: folder.id.toString(),
      name: folder.name,
      brandId: this.brandId
    });
    this.showModal = true;
  }

  deleteFolder(folder: Folder) {
    Swal.fire({
      title: this.translate.instant('admin.folders.deleteConfirmTitle'),
      html: `
      <p>${this.translate.instant('admin.folders.deleteConfirmText', { name: folder.name })}</p>
      <p class="text-red-600 font-semibold mt-3">
        ${this.translate.instant('admin.folders.deleteWarningSubfolders')}
      </p>
      <div class="mt-4 text-center">
        <input type="radio" id="confirmFolderDelete" name="deleteConfirm" value="yes" />
        <label for="confirmFolderDelete">${this.translate.instant('admin.folders.confirmDeleteLabel')}</label>
      </div>
    `,
      icon: 'warning',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: this.translate.instant('admin.folders.deleteConfirmYes'),
      cancelButtonText: this.translate.instant('admin.folders.deleteConfirmNo'),
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      },
      didOpen: () => {
        const confirmButton = Swal.getConfirmButton();
        confirmButton?.setAttribute('disabled', 'true');
        confirmButton?.classList.add('opacity-30');

        const radio = Swal.getPopup()?.querySelector<HTMLInputElement>('#confirmFolderDelete');
        if (radio) {
          radio.addEventListener('change', () => {
            confirmButton?.removeAttribute('disabled');
            confirmButton?.classList.remove('opacity-30');
          });
        }
      },
      preConfirm: () => {
        const radio = Swal.getPopup()?.querySelector<HTMLInputElement>('#confirmFolderDelete');
        if (!radio?.checked) {
          Swal.showValidationMessage(this.translate.instant('admin.folders.mustConfirmDelete'));
          return false;
        }
        return true;
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.generalService.delete(`/folders/${folder.id}`)
          .then(() => this.getData())
          .catch((err) => {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('general.warning'),
              text: err.error || 'Error al realizar la acción',
              confirmButtonText: "Ok",
              customClass: {
                confirmButton: 'swal2-confirm custom'
              }
            });
          })
          .finally(() => this.isLoading = false);
      }
    });
  }

  toFolder(brandCountryId: number, folderId: number, folderName: string): void {
    localStorage.setItem('folder', JSON.stringify(this.folder));
    this.router.navigate(['/admin/folders'], { queryParams: { brandCountryId, folderId, folderName } });
  }

  save1() {
    this.isLoading = true;

    const formData = new FormData();
    formData.append('folderId', this.folderId!.toString());
    formData.append('fileName', this.form1.get('fileName')!.value ?? '');
    if (this.form1.get('replicate')?.value) {
      for (const id of this.form1.get('countryIds')?.value || []) {
        formData.append('brandCountryIds', id);
      }
      for (const name of this.folder) {
        formData.append('folders', name);
      }
    }

    if (this.fileToUpload) {
      formData.append('file', this.fileToUpload);
    }

    const request = this.editingAssetId
      ? this.generalService.putForm(`/assets`, this.editingAssetId.toString(), formData)
      : this.generalService.postForm('/assets/upload', formData);

    request
      .then(() => {
        this.getData();
        this.showModal1 = false;
        this.filePreviewUrl = null;
      })
      .catch((err) => {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text: err.error.message || 'Error al realizar la acción',
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      })
      .finally(() => (this.isLoading = false));
  }

  save() {
    this.isLoading = true;
    const data = {
      ...this.form.getRawValue()
    };
    const payload = { name: data.name, brandId: this.brandCountryId, parentFolderId: this.folderId || null, brandCountryIds: data.countryIds, folders: this.folder };

    if (data.id) {
      this.generalService.put('/folders', data.id, payload)
        .then(() => {
          this.getData();
          this.showModal = false;
        }).finally(() => this.isLoading = false);
    } else {
      this.generalService.post('/folders', payload)
        .then(() => {
          this.getData();
          this.showModal = false;
        }).finally(() => this.isLoading = false);
    }
  }

}
