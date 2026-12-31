import {APP_ID} from './apps.js';
import {getAppIdCandidates} from './app-icons.js';
import {getRemovalInfo, removePackage} from './luna.js';

export function protectedId(id) {
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9._-]*$/i.test(id)) return true;
  const key = id.toLowerCase();
  return key === APP_ID || /^(com\.(webos|palm|lge|lg)|org\.webosproject)\./.test(key) ||
    /(^|[.])(hbchannel|home[-_.]?chooser|lgcontentstore|lgappstore|homebrewchannel)([.]|$)/.test(key);
}

export async function uninstallApp(id) {
  if (protectedId(id)) throw new Error('Este aplicativo é protegido.');
  const info = await getRemovalInfo(id);
  if (info.id === id && info.removable === false) {
    throw new Error('O webOS marcou este aplicativo como não removível.');
  }
  if (info.id !== id || info.removable !== true || info.visible === false ||
      info.locked === true || info.protected === true || (info.packageId && info.packageId !== id)) {
    throw new Error('O webOS não confirmou que este aplicativo pode ser removido.');
  }
  await removePackage(id, info.installSource === 'developer' || info.type === 'dev' ||
    /^\/media\/developer\//.test(info.folderPath || ''));
}

export function withoutApp(config, id) {
  function clean(source) {
    if (!source || !source.launcher) return source;
    const launcher = Object.assign({}, source.launcher);
    const custom = (config.launcher.customApps || []).concat(launcher.customApps || []);
    function matches(key) {
      const entry = custom.find(function (item) { return item && item.id === key; });
      return key === id || (entry ? entry.launchId === id : getAppIdCandidates(key).indexOf(id) >= 0);
    }
    if (launcher.pinnedApps) {
      launcher.pinnedApps = launcher.pinnedApps.filter(function (key) { return !matches(key); });
    }
    if (launcher.remoteShortcuts) {
      const shortcuts = Object.assign({}, launcher.remoteShortcuts);
      Object.keys(shortcuts).forEach(function (code) {
        if (shortcuts[code] === id) delete shortcuts[code];
      });
      launcher.remoteShortcuts = shortcuts;
    }
    return Object.assign({}, source, {launcher: launcher});
  }
  const next = clean(config);
  if (config.profiles) {
    next.profiles = Object.assign({}, config.profiles);
    Object.keys(next.profiles).forEach(function (key) {
      next.profiles[key] = clean(next.profiles[key]);
    });
  }
  return next;
}
