const clock = (at) => `(() => {
  const Real = Date;
  const ahead = new Real(${JSON.stringify(at)}).getTime() - Real.now();
  window.Date = class extends Real {
    constructor(...parts) {
      if (parts.length) super(...parts);
      else super(Real.now() + ahead);
    }
    static now() {
      return Real.now() + ahead;
    }
  };
})()`;

const freshShaders = () => `{
  const context = WebGL2RenderingContext.prototype;
  const compile = context.shaderSource;
  let count = 0;
  context.shaderSource = function (shader, text) {
    const mark = (${1000 + Math.random() * 90000} + count++ * 0.013).toFixed(5);
    const extra = /gl_Position/.test(text)
      ? 'gl_Position = vec4(float(gl_VertexID) * ' + mark + ');'
      : 'if (gl_FragCoord.x < -' + mark + ') discard;';
    return compile.call(this, shader, text.replace(/void\\s+main\\s*\\(\\s*\\)\\s*\\{/, (head) => head + extra));
  };
}`;

export const sleep = (time) => new Promise((resolve) => setTimeout(resolve, time));

export const openTab = async ({ width = 1440, height = 900, at, cold = false, onFrame } = {}) => {
  const socket = new WebSocket(process.env.CDP_URL);
  await new Promise((resolve) => (socket.onopen = resolve));
  const waiting = new Map();
  const problems = new Set();
  let count = 0;
  let sessionId;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++count, resolve);
      socket.send(JSON.stringify({ id: count, method, params, sessionId }));
    });
  socket.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (method === 'Runtime.exceptionThrown')
      problems.add(params.exceptionDetails.exception?.description?.slice(0, 300));
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error')
      problems.add(params.args.map(({ value, description }) => value ?? description).join(' '));
    if (method === 'Page.screencastFrame') {
      onFrame?.(params);
      void send('Page.screencastFrameAck', { sessionId: params.sessionId });
    }
    waiting.get(id)?.(result ?? error);
    waiting.delete(id);
  };
  const { targetInfos } = await send('Target.getTargets');
  const { targetId } = targetInfos.find(
    ({ type, url }) => type === 'page' && url === 'about:blank'
  );
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  const phone = width < 700;
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: phone ? 3 : 2,
    mobile: phone
  });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const early = (source) => send('Page.addScriptToEvaluateOnNewDocument', { source });
  if (at) await early(clock(at));
  if (cold) {
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await early(freshShaders());
  }
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description);
    return result?.value;
  };
  return {
    phone,
    width,
    height,
    problems,
    send,
    early,
    run,
    go: (url) => send('Page.navigate', { url }),
    async roomReady(limit = 30000) {
      const ready = () => run(`Boolean(document.querySelector('[data-room-tour-ready]'))`);
      for (let waited = 0; waited < limit; waited += 200) {
        if (await ready()) return true;
        await sleep(200);
      }
      return false;
    }
  };
};
