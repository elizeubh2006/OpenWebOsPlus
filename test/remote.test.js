// @vitest-environment node
import {afterEach, describe, expect, it, vi} from 'vitest';
import {COLOR_BUTTONS, REMOTE_KEY, createColorPress, digitFromKey} from '../src/js/remote.js';
import {loadConfig, saveConfig, setRemoteShortcut} from '../src/js/config.js';

describe('colored remote buttons', () => {
  const red = COLOR_BUTTONS[0];
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('fires once on release despite repeated key events', () => {
    const short = vi.fn();
    const press = createColorPress(short, vi.fn());
    press.down(red);
    press.down(red);
    press.down(red, true);
    expect(short).not.toHaveBeenCalled();
    press.up(red.code);
    press.up(red.code);
    expect(short).toHaveBeenCalledExactlyOnceWith(red);
  });

  it('holds for one second without a short action on release', () => {
    vi.useFakeTimers();
    const short = vi.fn();
    const long = vi.fn();
    const press = createColorPress(short, long);
    press.down(red);
    vi.advanceTimersByTime(999);
    expect(long).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    press.down(red, true);
    press.up(red.code);
    expect(long).toHaveBeenCalledExactlyOnceWith(red);
    expect(short).not.toHaveBeenCalled();
  });

  it('persists and removes a shortcut from older preferences', () => {
    const storage = new Map();
    vi.stubGlobal('localStorage', {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    });
    const config = loadConfig();
    delete config.launcher.remoteShortcuts;
    saveConfig(config);
    const current = loadConfig();
    expect(current.launcher.remoteShortcuts).toEqual({});
    setRemoteShortcut(current.launcher, red.code, 'test.app');
    saveConfig(current);
    const restored = loadConfig();
    expect(restored.launcher.remoteShortcuts[403]).toBe('test.app');
    setRemoteShortcut(restored.launcher, red.code, '');
    saveConfig(restored);
    expect(loadConfig().launcher.remoteShortcuts).toEqual({});
  });
});

describe('remote key table', () => {
  it('defines the Channel Up / Channel Down keycodes', () => {
    expect(REMOTE_KEY.CHANNEL_UP).toBe(427);
    expect(REMOTE_KEY.CHANNEL_DOWN).toBe(428);
  });
});

describe('digitFromKey', () => {
  it('maps the digit row (1-9 = 49-57, 0 = 48)', () => {
    expect(digitFromKey(48)).toBe(0);
    for (let n = 1; n <= 9; n += 1) {
      expect(digitFromKey(48 + n)).toBe(n);
    }
  });

  it('maps the numeric keypad (0-9 = 96-105)', () => {
    expect(digitFromKey(96)).toBe(0);
    for (let n = 1; n <= 9; n += 1) {
      expect(digitFromKey(96 + n)).toBe(n);
    }
  });

  it('maps a single-character key when no code matches', () => {
    expect(digitFromKey(0, '7')).toBe(7);
    expect(digitFromKey(undefined, '0')).toBe(0);
  });

  it('prefers the key over the code', () => {
    expect(digitFromKey(49, '3')).toBe(3);
  });

  it('returns -1 for non-number keys', () => {
    expect(digitFromKey(37)).toBe(-1);
    expect(digitFromKey(13)).toBe(-1);
    expect(digitFromKey(undefined)).toBe(-1);
    expect(digitFromKey(0, 'a')).toBe(-1);
  });

  it('falls back to the code when the key is not a digit character', () => {
    // Shift+1 reports key "!" but the digit-row code 49.
    expect(digitFromKey(49, '!')).toBe(1);
  });
});
