import { Routes } from '@angular/router';
import { FoldersComponent } from './pages/folders/folders.component';
import { LoginComponent } from './pages/login/login.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { InitComponent } from './pages/init/init.component';
import { BrandsComponent } from './pages/brands/brands.component';
import { FilesAssetsComponent } from './pages/files-assets/files-assets.component';
import { LogosComponent } from './pages/logos/logos.component';
import { StickerComponent } from './pages/sticker/sticker.component';
import { EmpaquesComponent } from './pages/empaques/empaques.component';
import { OtrosComponent } from './pages/otros/otros.component';
import { AdminBrandsComponent } from './pages/admin-brands/admin-brands.component';
import { AdminFoldersComponent } from './pages/admin-folders/admin-folders.component';
import { AdminAssetsComponent } from './pages/admin-assets/admin-assets.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AdminLoginComponent } from './pages/admin-login/admin-login.component';
import { AdminCountriesComponent } from './pages/admin-countries/admin-countries.component';
import { AdminUsersComponent } from './pages/admin-users/admin-users.component';
import { AuthGuard } from './guards/auth.guard';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { AdminBrandsCountriesComponent } from './pages/admin-brands-countries/admin-brands-countries.component';
import { BrandsCountriesComponent } from './pages/brands-countries/brands-countries.component';

export const routes: Routes = [
  { path: '', component: InitComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'admin', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'admin/users', component: AdminUsersComponent, canActivate: [AuthGuard] },
  { path: 'admin/countries', component: AdminCountriesComponent, canActivate: [AuthGuard] },
  { path: 'admin/brands', component: AdminBrandsComponent, canActivate: [AuthGuard] },
  { path: 'admin/admin-brands-countries', component: AdminBrandsCountriesComponent, canActivate: [AuthGuard] },
  { path: 'admin/folders', component: AdminFoldersComponent, canActivate: [AuthGuard] },
  { path: 'admin/assets', component: AdminAssetsComponent, canActivate: [AuthGuard] },
  { path: 'brands', component: BrandsComponent, canActivate: [AuthGuard] },
  { path: 'brands-countries', component: BrandsCountriesComponent, canActivate: [AuthGuard] },
  { path: 'brand/:id', component: FoldersComponent, canActivate: [AuthGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'files-assets/:id', component: FilesAssetsComponent },
  { path: 'logos', component: LogosComponent },
  { path: 'stickers', component: StickerComponent },
  { path: 'empaques', component: EmpaquesComponent },
  { path: 'otros', component: OtrosComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: '**', component: NotFoundComponent },
];
