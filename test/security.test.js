import {afterEach, expect, it, vi} from 'vitest';
import {connect} from '../scripts/tv/inspect.js';

vi.mock('../src/js/compat.js', () => ({
  compatFetch: vi.fn(async () => ({
    ok: true,
    text: async () => JSON.stringify({latitude: 1, longitude: 2, daily: {time: ['2026-01-01']}})
  }))
}));

afterEach(() => { vi.unstubAllGlobals(); });

it('descarta somente o cache antigo e reutiliza a previsão em memória', async () => {
  const storage = new Map([['openwebosplus.weather.v1', '{}'], ['preferencia', 'ok']]);
  vi.stubGlobal('localStorage', {
    removeItem: key => storage.delete(key),
    setItem: (key, value) => storage.set(key, value)
  });
  const {createWeatherPanel} = await import('../src/js/weather.js');
  const {compatFetch} = await import('../src/js/compat.js');
  const panel = createWeatherPanel(document.createElement('div'), () => ({}));
  await panel.refresh();
  await panel.refresh();
  expect(compatFetch).toHaveBeenCalledTimes(1);
  expect([...storage]).toEqual([['preferencia', 'ok']]);
});

it('ignora mensagens inválidas e só aceita respostas pendentes do inspetor', async () => {
  vi.stubGlobal('fetch', async () => ({json: async () => [{
    type: 'page', url: '/io.github.elizeubh2006.openwebosplus/', webSocketDebuggerUrl: 'ws://localhost/test'
  }]}));
  vi.stubGlobal('WebSocket', class {
    constructor() { queueMicrotask(() => this.onopen()); }
    send(request) {
      const {id, method} = JSON.parse(request);
      const result = method === 'Runtime.evaluate' ? {result: {value: {config: null}}} : {usedSize: 42};
      for (const data of ['{', 'null', '{"method":"Network.responseReceived","params":{}}',
        JSON.stringify({id: String(id), result: {}}), JSON.stringify({id: id + 1, result: {}}),
        JSON.stringify({id, result: []}), JSON.stringify({id, result})]) {
        this.onmessage({data});
      }
    }
  });
  const inspector = await connect(1234);
  expect((await inspector.sample()).status.heapBytes).toBe(42);
});
