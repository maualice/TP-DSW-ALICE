import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full',
  },
  {
    path: 'products',
    loadComponent: () =>
      import(
        './features/products/pages/products-list/products-list.component'
      ).then((m) => m.ProductsListComponent),
  },
  {
    path: 'categories',
    loadComponent: () =>
      import(
        './features/categories/pages/categories-page/categories-page.component'
      ).then((m) => m.CategoriesPageComponent),
  },
  {
    path: '**',
    redirectTo: 'products',
  },
];
