import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {uninstallApp, withoutApp} from '../src/js/uninstall.js';
import {listApps} from '../src/js/luna.js';

const appleTV = {
  appInfo: {
    id: 'com.apple.appletv',
    title: 'Apple TV',
    systemApp: false,
    removable: true,
    type: 'stub',
    internalInstallationOnly: true
  },
  appId: 'com.apple.appletv',
  returnValue: true
};

const id = 'demo.app';
let info, request, cancel;
beforeEach(() => {
  info = {id, removable: true};
  cancel = vi.fn();
  request = vi.fn((uri, options) => {
    if (options.method === 'getAppInfo') options.onSuccess({appInfo: info});
    return {cancel};
  });
  window.webOS = {service: {request}};
});
afterEach(() => { delete window.webOS; });

it.each(['io.github.elizeubh2006.openwebosplus', 'org.webosbrew.hbchannel',
  'org.webosbrew.homechooser', 'com.webos.app.lgappstore', 'com.webos.app.home',
  'com.palm.app.settings'])('blocks %s before invoking Luna', async (target) => {
  await expect(uninstallApp(target)).rejects.toThrow(/protegido/);
  expect(request).not.toHaveBeenCalled();
});

it.each([{removable: false}, {removable: undefined}, {id: 'other'}, {visible: false}])(
  'requires a positive system decision for the same app %j', async (fields) => {
    Object.assign(info, fields);
    await expect(uninstallApp(id)).rejects.toThrow(/webOS/);
    expect(request).toHaveBeenCalledTimes(1);
  });

async function start(target = id) {
  const finished = vi.fn();
  const operation = uninstallApp(target).then(finished);
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  const [uri, options] = request.mock.calls[1];
  expect(options.parameters.id).toBe(target);
  return {uri, options, operation, finished};
}

it('uses the LG Store removal service for the webOS 5.6.2 Apple TV stub', async () => {
  request.mockImplementationOnce((uri, options) => options.onSuccess(appleTV));
  const {uri, options, operation} = await start(appleTV.appId);
  expect(uri).toBe('luna://com.webos.appInstallService');
  expect(options.method).toBe('remove');
  options.onSuccess({id: appleTV.appId, statusValue: 31, returnValue: true});
  await operation;
});

it('uses the installed catalog when getAppInfo fails, preserving explicit refusals', async () => {
  request.mockImplementation((uri, options) => {
    if (options.method === 'listApps') options.onSuccess({apps: [appleTV.appInfo]});
    else options.onFailure({errorText: 'Access denied'});
    return {cancel};
  });
  await listApps();
  request.mockClear();
  request.mockImplementationOnce((uri, options) => options.onSuccess({
    appInfo: {...appleTV.appInfo, removable: false}
  }));
  await expect(uninstallApp(appleTV.appId)).rejects.toThrow(/webOS/);
  expect(request).toHaveBeenCalledOnce();
  await expect(uninstallApp(appleTV.appId)).rejects.toThrow(/Access denied/);
  await listApps();
  request.mockClear();
  request.mockImplementation((uri, options) => {
    if (options.method === 'getAppInfo') options.onFailure({errorText: 'Access denied'});
    return {cancel};
  });
  const {options, operation} = await start(appleTV.appId);
  expect(options.method).toBe('remove');
  options.onSuccess({statusValue: 31});
  await operation;
  await expect(uninstallApp(appleTV.appId)).rejects.toThrow(/Access denied/);
});

it('keeps the actual webOS reason and never retries Store apps through dev/remove', async () => {
  const {options, operation} = await start();
  options.onFailure({errorText: 'Not permitted to send', errorCode: -1});
  await expect(operation).rejects.toThrow(/Not permitted to send.*-1/);
  expect(request).toHaveBeenCalledTimes(2);
});

it('reports the reason from a failed removal notification', async () => {
  const {options, operation} = await start();
  options.onSuccess({statusValue: 25, details: {reason: 'App is running', errorCode: -7}});
  await expect(operation).rejects.toThrow(/App is running.*-7/);
});

it('waits for terminal success for a removable factory app', async () => {
  info.folderPath = '/usr/palm/applications/demo.app';
  const {uri, options, operation, finished} = await start();
  expect(uri).toBe('luna://com.webos.appInstallService');
  expect(options.method).toBe('remove');
  options.onSuccess({returnValue: true, subscribed: true});
  await Promise.resolve();
  expect(cancel).not.toHaveBeenCalled();
  expect(finished).not.toHaveBeenCalled();
  options.onSuccess({returnValue: true, statusValue: 31});
  await operation;
  expect(cancel).toHaveBeenCalledOnce();
});

it('uses Homebrew Channel for developer packages', async () => {
  info.folderPath = '/media/developer/apps/usr/palm/applications/demo.app';
  const {uri, options, operation} = await start();
  expect(uri).toBe('luna://org.webosbrew.hbchannel.service');
  expect(options.method).toBe('uninstall');
  options.onSuccess({returnValue: true, statusText: 'Finished.'});
  await operation;
});

it('does not retry a failed removal or run success cleanup', async () => {
  const {options, operation, finished} = await start();
  options.onSuccess({returnValue: true, statusValue: 25});
  await expect(operation).rejects.toThrow(/remoção/);
  expect(finished).not.toHaveBeenCalled();
  expect(request).toHaveBeenCalledTimes(2);
});

it('cleans pins, custom pins, profiles and color keys without mutating the original', () => {
  const launcher = {pinnedApps: [id, 'custom', 'keep'], customApps: [{id: 'custom', launchId: id}],
    remoteShortcuts: {403: id, 404: 'keep', 405: id}};
  const next = withoutApp({launcher, profiles: {night: {launcher}}}, id);
  expect(next.launcher.pinnedApps).toEqual(['keep']);
  expect(next.launcher.remoteShortcuts).toEqual({404: 'keep'});
  expect(next.profiles.night.launcher).toEqual(next.launcher);
  expect(launcher.pinnedApps).toHaveLength(3);
  expect(launcher.remoteShortcuts[403]).toBe(id);
});
