import { TestBed } from '@angular/core/testing';
import { OpenDialog, OpenDialogs } from './open-dialogs';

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
});
