import { TestBed } from '@angular/core/testing';
import { OpenDialog, OpenDialogs, isDialogUrl, cameFromHomeDialog } from './open-dialogs';

describe('isDialogUrl', () => {
  it.each([
    '/expenses/new',
    '/expenses/abc',
    '/expenses/abc/edit',
    '/expenses/abc?x=1',
    '/categories/new',
    '/categories/abc/edit',
  ])('recognises %s', (url) => {
    expect(isDialogUrl(url)).toBe(true);
  });

  it.each([
    '/expenses',
    '/expenses/abc/other',
    '/expenses/abc/edit/x',
    '/categories/archived',
    '/history',
  ])('ignores %s', (url) => {
    expect(isDialogUrl(url)).toBe(false);
  });
});

function fakeDialog(log: string[], name: string): OpenDialog {
  return { close: () => log.push(name) };
}

describe('OpenDialogs', () => {
  let service: OpenDialogs;
  let log: string[];

  beforeEach(() => {
    service = TestBed.inject(OpenDialogs);
    log = [];
  });

  it('starts empty and closeTop does nothing', () => {
    expect(service.hasOpen()).toBe(false);
    expect(service.closeTop()).toBe(false);
  });

  it('registers dialogs and reports them open', () => {
    service.register(fakeDialog(log, 'a'));
    expect(service.hasOpen()).toBe(true);
  });

  it('closes only the top dialog', () => {
    service.register(fakeDialog(log, 'a'));
    service.register(fakeDialog(log, 'b'));
    expect(service.closeTop()).toBe(true);
    expect(log).toEqual(['b']);
  });

  it('removes a dialog from the stack', () => {
    const a = fakeDialog(log, 'a');
    const b = fakeDialog(log, 'b');
    service.register(a);
    service.register(b);
    service.unregister(b);
    service.closeTop();
    expect(log).toEqual(['a']);
    service.unregister(a);
    expect(service.hasOpen()).toBe(false);
  });

  it('does not duplicate a dialog registered twice', () => {
    const a = fakeDialog(log, 'a');
    service.register(a);
    service.register(a);
    service.unregister(a);
    expect(service.hasOpen()).toBe(false);
  });

  it('ignores unregistering an unknown dialog', () => {
    service.unregister(fakeDialog(log, 'x'));
    expect(service.hasOpen()).toBe(false);
  });

  it('hands the held ghost over once', () => {
    const ghost = document.createElement('dialog');
    service.holdGhost(ghost);
    expect(service.takeGhost()).toBe(ghost);
    expect(service.takeGhost()).toBeNull();
  });

  it('drops a ghost that has waited too long', () => {
    vi.useFakeTimers();
    service.holdGhost(document.createElement('dialog'));
    vi.advanceTimersByTime(5000);
    expect(service.takeGhost()).toBeNull();
    vi.useRealTimers();
  });

  it('replaces an unused ghost with the newer one', () => {
    const first = document.createElement('dialog');
    const second = document.createElement('dialog');
    service.holdGhost(first);
    service.holdGhost(second);
    expect(service.takeGhost()).toBe(second);
  });
});

describe('cameFromHomeDialog', () => {
  it('reads the origin from the query', () => {
    expect(cameFromHomeDialog('/expenses/new?from=home')).toBe(true);
    expect(cameFromHomeDialog('/expenses/new?category=food&from=home#top')).toBe(true);
    expect(cameFromHomeDialog('/expenses/new')).toBe(false);
  });
});
