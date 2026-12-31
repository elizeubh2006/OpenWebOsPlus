import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from 'vitest';
import {createFocusManager} from '../src/js/focus.js';

const onNumber = vi.fn();
const onChannelUp = vi.fn();
const onChannelDown = vi.fn();
const onBlue = vi.fn();
const onRed = vi.fn();
const onGreen = vi.fn();
const onAppHold = vi.fn();
let root;

function press(keyCode, key) {
  const event = new KeyboardEvent('keydown', {key: key || '', bubbles: true, cancelable: true});
  Object.defineProperty(event, 'keyCode', {value: keyCode});
  document.dispatchEvent(event);
  document.dispatchEvent(new KeyboardEvent('keyup', {keyCode, bubbles: true}));
  return event;
}

beforeAll(() => {
  root = document.createElement('div');
  root.id = 'app';
  document.body.appendChild(root);
  createFocusManager(root, {
    onNumber: onNumber,
    onChannelUp: onChannelUp,
    onChannelDown: onChannelDown,
    onBlue, onRed, onGreen, onAppHold
  });
});

afterEach(() => {
  vi.useRealTimers();
  onAppHold.mockClear();
  onNumber.mockClear();
  onChannelUp.mockClear();
  onChannelDown.mockClear();
  onBlue.mockClear();
  onRed.mockClear();
  onGreen.mockClear();
  document.body.className = '';
  root.innerHTML = '';
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
});

it.each(['', 'all-apps-tile'])('separates short OK from holding OK on a tile %s', (extra) => {
  vi.useFakeTimers();
  root.innerHTML = '<button class="focusable app-tile ' + extra + '" data-launch-id="demo"></button>';
  const tile = root.firstChild;
  tile.onclick = vi.fn();
  tile.focus();
  press(13, 'Enter');
  expect(tile.onclick).toHaveBeenCalledTimes(1);
  tile.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
  vi.advanceTimersByTime(999);
  expect(onAppHold).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  tile.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, repeat: true}));
  tile.dispatchEvent(new KeyboardEvent('keyup', {key: 'Enter', bubbles: true}));
  expect(onAppHold).toHaveBeenCalledTimes(1);
  expect(onAppHold).toHaveBeenCalledWith(tile);
  expect(tile.onclick).toHaveBeenCalledTimes(1);
});

afterAll(() => {
  root.remove();
});

describe('number-key routing', () => {
  it('calls onNumber with the digit on the home screen', () => {
    press(49, '1');
    expect(onNumber).toHaveBeenCalledWith(1);
    press(57, '9');
    expect(onNumber).toHaveBeenCalledWith(9);
  });

  it('maps the numeric keypad too', () => {
    press(97, '');
    expect(onNumber).toHaveBeenCalledWith(1);
  });

  it('ignores 0 and non-number keys', () => {
    press(48, '0');
    press(37, 'ArrowLeft');
    press(13, 'Enter');
    expect(onNumber).not.toHaveBeenCalled();
  });

  it('ignores numbers while a settings text field is being edited', () => {
    const input = document.createElement('input');
    input.type = 'text';
    input.readOnly = false;
    input.dataset.tvEdit = '1';
    root.appendChild(input);
    input.focus();
    press(49, '1');
    expect(onNumber).not.toHaveBeenCalled();
  });

  it('ignores numbers while Settings is open', () => {
    document.body.classList.add('settings-open');
    press(49, '1');
    expect(onNumber).not.toHaveBeenCalled();
  });

  it('ignores numbers while the All apps overlay is open', () => {
    const overlay = document.createElement('div');
    overlay.className = 'all-apps';
    overlay.appendChild(document.createElement('button'));
    root.appendChild(overlay);
    press(49, '1');
    expect(onNumber).not.toHaveBeenCalled();
  });
});

describe('channel-key routing', () => {
  it('fires onChannelUp / onChannelDown for the remote keycodes', () => {
    press(427);
    expect(onChannelUp).toHaveBeenCalledTimes(1);
    press(428);
    expect(onChannelDown).toHaveBeenCalledTimes(1);
  });

  it('normalises the ChannelUp / ChannelDown keyboard keys', () => {
    press(0, 'ChannelUp');
    expect(onChannelUp).toHaveBeenCalledTimes(1);
    press(0, 'ChannelDown');
    expect(onChannelDown).toHaveBeenCalledTimes(1);
  });

  it('does not fire for other keys', () => {
    press(37, 'ArrowLeft');
    press(38, 'ArrowUp');
    press(403, 'Red');
    press(13, 'Enter');
    press(49, '1');
    expect(onChannelUp).not.toHaveBeenCalled();
    expect(onChannelDown).not.toHaveBeenCalled();
  });
});

describe('blue-key routing', () => {
  it('fires onBlue for the remote keycode', () => {
    press(406);
    expect(onBlue).toHaveBeenCalledTimes(1);
  });

  it('preserves the original red and green actions and leaves yellow idle', () => {
    press(403);
    press(404);
    press(405);
    expect(onRed).toHaveBeenCalledTimes(1);
    expect(onGreen).toHaveBeenCalledTimes(1);
    expect(onBlue).not.toHaveBeenCalled();
  });
});
