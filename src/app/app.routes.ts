import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'camera', pathMatch: 'full' },
  { path: 'camera', loadComponent: () => import('./camera/camera.page').then(m => m.CameraPage) }
];
