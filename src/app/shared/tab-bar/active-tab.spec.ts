import { activeTab } from './active-tab';

describe('activeTab', () => {
  it('matches the tab of the page', () => {
    expect(activeTab('/', null)).toBe('/');
    expect(activeTab('/?edit=1', null)).toBe('/');
    expect(activeTab('/categories', null)).toBe('/categories');
    expect(activeTab('/categories/archived', null)).toBe('/categories');
    expect(activeTab('/settings', null)).toBe('/settings');
    expect(activeTab('/history', null)).toBe('/history');
  });

  it('has no active tab for an unknown page', () => {
    expect(activeTab('/expenses/new', null)).toBeNull();
    expect(activeTab('/welcome', null)).toBeNull();
  });

  it('keeps the tab of the page under a dialog', () => {
    expect(activeTab('/categories/abc', '/')).toBe('/');
    expect(activeTab('/categories/abc/edit', '/')).toBe('/');
    expect(activeTab('/categories/new', '/categories')).toBe('/categories');
  });

  it('falls back to the dialog route when there is no page under it', () => {
    expect(activeTab('/categories/abc', null)).toBe('/categories');
  });
});
