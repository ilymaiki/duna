import { isDialogUrl } from '../dialog/open-dialogs';

const TABS = ['/categories', '/history', '/settings'];

export function activeTab(current: string, background: string | null): string | null {
  const url = isDialogUrl(current) && background !== null ? background : current;
  const path = url.split(/[?#]/)[0];
  if (path === '/') {
    return '/';
  }
  return TABS.find((tab) => path === tab || path.startsWith(`${tab}/`)) ?? null;
}
