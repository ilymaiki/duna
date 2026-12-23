import { Routes } from '@angular/router';
import { leaveDialogs } from './shared/dialog/leave-dialogs';
import { ModalLayout } from './shared/modal-layout/modal-layout';
import { onlyBeforeWelcome, requireWelcome } from './features/welcome/logic/welcome-guards';

const notFound = () =>
  import('./features/not-found/pages/not-found/not-found').then((m) => m.NotFound);

const categoryForm = () =>
  import('./features/categories/pages/category-form/category-form').then((m) => m.CategoryForm);

const expenseForm = () =>
  import('./features/expenses/pages/expense-form/expense-form').then((m) => m.ExpenseForm);

export const routes: Routes = [
  {
    path: 'welcome',
    title: 'Bienvenida',
    canActivate: [onlyBeforeWelcome],
    loadComponent: () => import('./features/welcome/pages/welcome/welcome').then((m) => m.Welcome),
  },
  {
    path: '',
    canActivateChild: [requireWelcome],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'DUNA',
        canDeactivate: [leaveDialogs],
        loadComponent: () => import('./features/home/pages/home/home').then((m) => m.Home),
      },
      {
        path: 'categories',
        title: 'Categorías',
        loadComponent: () =>
          import('./features/categories/pages/category-list/category-list').then(
            (m) => m.CategoryList,
          ),
      },
      {
        path: 'categories/archived',
        title: 'Archivadas',
        loadComponent: () =>
          import('./features/categories/pages/category-archived/category-archived').then(
            (m) => m.CategoryArchived,
          ),
      },
      {
        path: '',
        component: ModalLayout,
        children: [
          {
            path: 'categories/new',
            title: 'Nueva categoría',
            canDeactivate: [leaveDialogs],
            loadComponent: categoryForm,
          },
          {
            path: 'expenses/new',
            title: 'Añadir gasto',
            canDeactivate: [leaveDialogs],
            loadComponent: expenseForm,
          },
          {
            path: 'expenses/:id',
            title: 'Gasto',
            canDeactivate: [leaveDialogs],
            loadComponent: () =>
              import('./features/expenses/pages/expense-detail/expense-detail').then(
                (m) => m.ExpenseDetail,
              ),
          },
          {
            path: 'expenses/:id/edit',
            title: 'Editar gasto',
            canDeactivate: [leaveDialogs],
            loadComponent: expenseForm,
          },
          {
            path: 'categories/:id',
            title: 'Categoría',
            canDeactivate: [leaveDialogs],
            loadComponent: () =>
              import('./features/categories/pages/category-detail/category-detail').then(
                (m) => m.CategoryDetail,
              ),
          },
          {
            path: 'categories/:id/edit',
            title: 'Editar categoría',
            canDeactivate: [leaveDialogs],
            loadComponent: categoryForm,
          },
        ],
      },
      {
        path: 'history',
        title: 'Historial',
        loadComponent: () =>
          import('./features/history/pages/history/history').then((m) => m.History),
      },
      {
        path: 'settings',
        title: 'Ajustes',
        loadComponent: () =>
          import('./features/settings/pages/settings/settings').then((m) => m.Settings),
      },
      { path: '**', title: 'Página no encontrada', loadComponent: notFound },
    ],
  },
];
