import { Routes } from '@angular/router';
import { onlyBeforeWelcome, requireWelcome } from './features/welcome/welcome-guards';

const notFound = () =>
  import('./features/not-found/not-found').then((m) => m.NotFound);

const categoryForm = () =>
  import('./features/categories/category-form/category-form').then((m) => m.CategoryForm);

export const routes: Routes = [
  {
    path: 'welcome',
    title: 'Bienvenida',
    canActivate: [onlyBeforeWelcome],
    loadComponent: () => import('./features/welcome/welcome').then((m) => m.Welcome),
  },
  {
    path: '',
    canActivateChild: [requireWelcome],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'DUNA',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
      {
        path: 'categories',
        title: 'Categorías',
        loadComponent: () =>
          import('./features/categories/category-list/category-list').then((m) => m.CategoryList),
      },
      {
        path: 'categories/new',
        title: 'Nueva categoría',
        loadComponent: categoryForm,
      },
      {
        path: 'categories/:id',
        title: 'Categoría',
        loadComponent: () =>
          import('./features/categories/category-detail/category-detail').then(
            (m) => m.CategoryDetail,
          ),
      },
      {
        path: 'categories/:id/edit',
        title: 'Editar categoría',
        loadComponent: categoryForm,
      },
      { path: 'history', title: 'Historial', loadComponent: notFound },
      {
        path: 'settings',
        title: 'Ajustes',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
      },
      { path: 'expenses/new', title: 'Añadir gasto', loadComponent: notFound },
      { path: '**', title: 'Página no encontrada', loadComponent: notFound },
    ],
  },
];
