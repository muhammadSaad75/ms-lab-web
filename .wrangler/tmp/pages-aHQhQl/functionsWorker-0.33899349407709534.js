var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// seed-data.mjs
var shopSeed = {
  "products": [
    {
      "id": "p-1",
      "sku": "KC-M-001",
      "name": "Forest Heritage Shirt",
      "slug": "forest-heritage-shirt",
      "description": "A premium forest green heritage shirt cut from breathable cotton-linen blend. Mother-of-pearl buttons, a curved hem and a chest pocket make it a versatile piece for workdays and evenings alike.",
      "shortDescription": "Breathable cotton-linen heritage shirt in forest green.",
      "images": [
        "swatch-forest",
        "swatch-cream"
      ],
      "mainImage": "swatch-forest",
      "category": "Men's Collection",
      "subcategory": "Shirts",
      "brand": "Kapra Corner",
      "originalPrice": 5200,
      "salePrice": 3900,
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Forest Green",
        "Cream"
      ],
      "stock": 24,
      "status": "active",
      "featured": true,
      "newArrival": true,
      "seoTitle": "Forest Heritage Shirt \u2014 Kapra Corner",
      "seoDescription": "Premium forest green cotton-linen heritage shirt for men. Rs. 3,900 (was Rs. 5,200). Cash on Delivery across Pakistan.",
      "imageAlt": "Forest green cotton-linen heritage shirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-2",
      "sku": "KC-M-002",
      "name": "Charcoal Oversized Tee",
      "slug": "charcoal-oversized-tee",
      "description": "Heavyweight cotton oversized tee in charcoal with a dropped shoulder and relaxed fit. Minimal, modern and built to last.",
      "shortDescription": "Heavyweight charcoal cotton oversized tee.",
      "images": [
        "swatch-charcoal",
        "swatch-white"
      ],
      "mainImage": "swatch-charcoal",
      "category": "Men's Collection",
      "subcategory": "Tees",
      "brand": "Kapra Corner",
      "originalPrice": 2800,
      "salePrice": null,
      "sizes": [
        "M",
        "L",
        "XL",
        "XXL"
      ],
      "colours": [
        "Charcoal",
        "White"
      ],
      "stock": 40,
      "status": "active",
      "featured": true,
      "newArrival": false,
      "seoTitle": "Charcoal Oversized Tee \u2014 Kapra Corner",
      "seoDescription": "Charcoal heavyweight oversized cotton tee for men. Rs. 2,800. Cash on Delivery available.",
      "imageAlt": "Charcoal oversized cotton tee by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-3",
      "sku": "KC-M-003",
      "name": "Charcoal Blazer",
      "slug": "charcoal-blazer",
      "description": "Tailored charcoal blazer in a structured wool blend. Notched lapels, two-button closure and a clean silhouette for formal occasions.",
      "shortDescription": "Tailored charcoal wool-blend blazer.",
      "images": [
        "swatch-charcoal",
        "swatch-forest"
      ],
      "mainImage": "swatch-charcoal",
      "category": "Men's Collection",
      "subcategory": "Blazers",
      "brand": "Kapra Corner",
      "originalPrice": 15e3,
      "salePrice": 11500,
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Charcoal"
      ],
      "stock": 8,
      "status": "active",
      "featured": true,
      "newArrival": false,
      "seoTitle": "Charcoal Blazer for Men \u2014 Kapra Corner",
      "seoDescription": "Tailored charcoal wool-blend blazer for men. Rs. 11,500 (was Rs. 15,000). Cash on Delivery across Pakistan.",
      "imageAlt": "Charcoal wool-blend blazer by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-4",
      "sku": "KC-M-004",
      "name": "Sale Red Shirt",
      "slug": "sale-red-shirt",
      "description": "Crisp sale red cotton shirt with a regular fit and button-down collar. A statement colour for festive occasions.",
      "shortDescription": "Crisp sale red cotton shirt, regular fit.",
      "images": [
        "swatch-sale"
      ],
      "mainImage": "swatch-sale",
      "category": "Men's Collection",
      "subcategory": "Shirts",
      "brand": "Kapra Corner",
      "originalPrice": 4600,
      "salePrice": 2990,
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Sale Red"
      ],
      "stock": 6,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Sale Red Cotton Shirt \u2014 Kapra Corner",
      "seoDescription": "Sale red cotton shirt for men. Rs. 2,990 (was Rs. 4,600). Cash on Delivery available.",
      "imageAlt": "Sale red cotton shirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-5",
      "sku": "KC-M-005",
      "name": "Forest Pocket Tee",
      "slug": "forest-pocket-tee",
      "description": "Soft cotton pocket tee in forest green with a small chest pocket and ribbed collar. An everyday essential.",
      "shortDescription": "Soft forest green cotton pocket tee.",
      "images": [
        "swatch-forest"
      ],
      "mainImage": "swatch-forest",
      "category": "Men's Collection",
      "subcategory": "Tees",
      "brand": "Kapra Corner",
      "originalPrice": 3100,
      "salePrice": null,
      "sizes": [
        "M",
        "L",
        "XL",
        "XXL"
      ],
      "colours": [
        "Forest Green"
      ],
      "stock": 27,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Forest Green Pocket Tee \u2014 Kapra Corner",
      "seoDescription": "Forest green cotton pocket tee for men. Rs. 3,100. Cash on Delivery available.",
      "imageAlt": "Forest green pocket tee by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-6",
      "sku": "KC-M-006",
      "name": "Heritage Linen Shirt",
      "slug": "heritage-linen-shirt",
      "description": "Lightweight linen shirt in cream with heritage stitching details. Breathable, relaxed and ideal for warm weather.",
      "shortDescription": "Lightweight cream linen shirt with heritage stitching.",
      "images": [
        "swatch-cream",
        "swatch-forest"
      ],
      "mainImage": "swatch-cream",
      "category": "Men's Collection",
      "subcategory": "Shirts",
      "brand": "Kapra Corner",
      "originalPrice": 5800,
      "salePrice": 4350,
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Cream",
        "Forest Green"
      ],
      "stock": 3,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Cream Linen Shirt for Men \u2014 Kapra Corner",
      "seoDescription": "Cream lightweight linen shirt for men. Rs. 4,350 (was Rs. 5,800). Low stock \u2014 order now.",
      "imageAlt": "Cream linen shirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-7",
      "sku": "KC-W-001",
      "name": "Cream Linen Kameez",
      "slug": "cream-linen-kameez",
      "description": "Elegant cream linen kameez with subtle tonal embroidery along the neckline. Breathable natural fabric for all-day comfort.",
      "shortDescription": "Cream linen kameez with tonal embroidery.",
      "images": [
        "swatch-cream",
        "swatch-forest"
      ],
      "mainImage": "swatch-cream",
      "category": "Women's Collection",
      "subcategory": "Kameez",
      "brand": "Kapra Corner",
      "originalPrice": 8500,
      "salePrice": 6500,
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Cream",
        "Forest Green"
      ],
      "stock": 18,
      "status": "active",
      "featured": false,
      "newArrival": true,
      "seoTitle": "Cream Linen Kameez \u2014 Kapra Corner",
      "seoDescription": "Women's cream linen kameez with tonal embroidery. Rs. 6,500 (was Rs. 8,500). Cash on Delivery across Pakistan.",
      "imageAlt": "Cream linen kameez by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-8",
      "sku": "KC-W-002",
      "name": "Midnight Embroidered Dress",
      "slug": "midnight-embroidered-dress",
      "description": "Charcoal embroidered dress with delicate threadwork and a flowing silhouette. Made for occasions that deserve attention.",
      "shortDescription": "Charcoal embroidered dress with flowing silhouette.",
      "images": [
        "swatch-charcoal"
      ],
      "mainImage": "swatch-charcoal",
      "category": "Women's Collection",
      "subcategory": "Tunics",
      "brand": "Kapra Corner",
      "originalPrice": 12e3,
      "salePrice": 9e3,
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colours": [
        "Charcoal"
      ],
      "stock": 12,
      "status": "active",
      "featured": true,
      "newArrival": false,
      "seoTitle": "Charcoal Embroidered Dress \u2014 Kapra Corner",
      "seoDescription": "Women's charcoal embroidered dress. Rs. 9,000 (was Rs. 12,000). Cash on Delivery available.",
      "imageAlt": "Charcoal embroidered dress by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-9",
      "sku": "KC-W-003",
      "name": "Floral Print Kurti",
      "slug": "floral-print-kurti",
      "description": "Soft cotton kurti in cream with a floral print and three-quarter sleeves. Comfortable for everyday wear.",
      "shortDescription": "Cream floral print cotton kurti.",
      "images": [
        "swatch-cream",
        "swatch-sale"
      ],
      "mainImage": "swatch-cream",
      "category": "Women's Collection",
      "subcategory": "Kurtis",
      "brand": "Kapra Corner",
      "originalPrice": 4200,
      "salePrice": 2990,
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Cream",
        "Sale Red"
      ],
      "stock": 30,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Floral Print Kurti \u2014 Kapra Corner",
      "seoDescription": "Women's cream floral print cotton kurti. Rs. 2,990 (was Rs. 4,200). Cash on Delivery available.",
      "imageAlt": "Cream floral print kurti by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-10",
      "sku": "KC-W-004",
      "name": "Embroidered Women Tunic",
      "slug": "embroidered-womens-tunic",
      "description": "Forest green cotton tunic with intricate embroidery on the yoke and sleeves. A premium pick for gatherings.",
      "shortDescription": "Forest green embroidered cotton tunic.",
      "images": [
        "swatch-forest",
        "swatch-cream"
      ],
      "mainImage": "swatch-forest",
      "category": "Women's Collection",
      "subcategory": "Tunics",
      "brand": "Kapra Corner",
      "originalPrice": 7200,
      "salePrice": 5400,
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Forest Green",
        "Cream"
      ],
      "stock": 14,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Forest Green Women's Tunic \u2014 Kapra Corner",
      "seoDescription": "Women's forest green embroidered cotton tunic. Rs. 5,400 (was Rs. 7,200). Cash on Delivery across Pakistan.",
      "imageAlt": "Forest green embroidered tunic by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-11",
      "sku": "KC-W-005",
      "name": "Women Denim Shirt",
      "slug": "womens-denim-shirt",
      "description": "Indigo denim shirt for women with a relaxed fit, chest pockets and mother-of-pearl buttons.",
      "shortDescription": "Indigo denim shirt for women, relaxed fit.",
      "images": [
        "swatch-indigo"
      ],
      "mainImage": "swatch-indigo",
      "category": "Women's Collection",
      "subcategory": "Shirts",
      "brand": "Kapra Corner",
      "originalPrice": 5400,
      "salePrice": null,
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Indigo"
      ],
      "stock": 20,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Women's Indigo Denim Shirt \u2014 Kapra Corner",
      "seoDescription": "Women's indigo denim shirt. Rs. 5,400. Cash on Delivery available.",
      "imageAlt": "Women's indigo denim shirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-12",
      "sku": "KC-W-006",
      "name": "Cream Wool Shawl",
      "slug": "cream-wool-shawl",
      "description": "Soft cream wool shawl with woven border details. Warm, lightweight and finished by hand.",
      "shortDescription": "Cream wool shawl with woven border.",
      "images": [
        "swatch-cream"
      ],
      "mainImage": "swatch-cream",
      "category": "Women's Collection",
      "subcategory": "Shawls",
      "brand": "Kapra Corner",
      "originalPrice": 6800,
      "salePrice": 5100,
      "sizes": [
        "One Size"
      ],
      "colours": [
        "Cream"
      ],
      "stock": 9,
      "status": "active",
      "featured": true,
      "newArrival": false,
      "seoTitle": "Cream Wool Shawl \u2014 Kapra Corner",
      "seoDescription": "Women's cream wool shawl with woven border. Rs. 5,100 (was Rs. 6,800). Cash on Delivery available.",
      "imageAlt": "Cream wool shawl by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-13",
      "sku": "KC-W-007",
      "name": "Sale Red Embroidered Kameez",
      "slug": "sale-red-embroidered-kameez",
      "description": "Vibrant sale red kameez with embroidered neckline and sleeves. Festive, bold and unmissable.",
      "shortDescription": "Sale red embroidered kameez, festive wear.",
      "images": [
        "swatch-sale"
      ],
      "mainImage": "swatch-sale",
      "category": "Women's Collection",
      "subcategory": "Kameez",
      "brand": "Kapra Corner",
      "originalPrice": 9500,
      "salePrice": 6650,
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colours": [
        "Sale Red"
      ],
      "stock": 5,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Sale Red Embroidered Kameez \u2014 Kapra Corner",
      "seoDescription": "Women's sale red embroidered kameez. Rs. 6,650 (was Rs. 9,500). Low stock.",
      "imageAlt": "Sale red embroidered kameez by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-14",
      "sku": "KC-K-001",
      "name": "Kids Denim Jacket",
      "slug": "kids-denim-jacket",
      "description": "Sturdy indigo denim jacket for kids with reinforced seams and a cosy lining. Built for play.",
      "shortDescription": "Sturdy indigo denim jacket for kids.",
      "images": [
        "swatch-indigo"
      ],
      "mainImage": "swatch-indigo",
      "category": "Kids Collection",
      "subcategory": "Jackets",
      "brand": "Kapra Corner",
      "originalPrice": 3600,
      "salePrice": null,
      "sizes": [
        "2",
        "4",
        "6",
        "8",
        "10",
        "12"
      ],
      "colours": [
        "Indigo"
      ],
      "stock": 22,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Kids' Denim Jacket \u2014 Kapra Corner",
      "seoDescription": "Kids' indigo denim jacket. Rs. 3,600. Cash on Delivery available.",
      "imageAlt": "Kids' indigo denim jacket by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-15",
      "sku": "KC-K-002",
      "name": "Forest Green Kids Hoodie",
      "slug": "forest-green-kids-hoodie",
      "description": "Soft forest green hoodie for kids with a front pouch pocket and ribbed cuffs. Warm and comfortable.",
      "shortDescription": "Soft forest green kids hoodie with pouch pocket.",
      "images": [
        "swatch-forest"
      ],
      "mainImage": "swatch-forest",
      "category": "Kids Collection",
      "subcategory": "Hoodies",
      "brand": "Kapra Corner",
      "originalPrice": 2900,
      "salePrice": 2100,
      "sizes": [
        "2",
        "4",
        "6",
        "8",
        "10",
        "12"
      ],
      "colours": [
        "Forest Green"
      ],
      "stock": 15,
      "status": "active",
      "featured": false,
      "newArrival": true,
      "seoTitle": "Forest Green Kids Hoodie \u2014 Kapra Corner",
      "seoDescription": "Kids' forest green hoodie. Rs. 2,100 (was Rs. 2,900). Cash on Delivery available.",
      "imageAlt": "Kids' forest green hoodie by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-16",
      "sku": "KC-K-003",
      "name": "Cream Cotton Kids Tee",
      "slug": "cream-cotton-kids-tee",
      "description": "Lightweight cream cotton tee for kids, soft on sensitive skin and easy to wash.",
      "shortDescription": "Lightweight cream cotton kids tee.",
      "images": [
        "swatch-cream",
        "swatch-white"
      ],
      "mainImage": "swatch-cream",
      "category": "Kids Collection",
      "subcategory": "Tees",
      "brand": "Kapra Corner",
      "originalPrice": 1800,
      "salePrice": null,
      "sizes": [
        "2",
        "4",
        "6",
        "8",
        "10"
      ],
      "colours": [
        "Cream",
        "White"
      ],
      "stock": 35,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Cream Cotton Kids Tee \u2014 Kapra Corner",
      "seoDescription": "Kids' cream cotton tee. Rs. 1,800. Cash on Delivery available.",
      "imageAlt": "Kids' cream cotton tee by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-17",
      "sku": "KC-K-004",
      "name": "Kids Formal Shirt",
      "slug": "kids-formal-shirt",
      "description": "White formal shirt for kids with a crisp collar and pearl buttons. Perfect for school events and gatherings.",
      "shortDescription": "White formal shirt for kids.",
      "images": [
        "swatch-white",
        "swatch-cream"
      ],
      "mainImage": "swatch-white",
      "category": "Kids Collection",
      "subcategory": "Shirts",
      "brand": "Kapra Corner",
      "originalPrice": 2400,
      "salePrice": 1750,
      "sizes": [
        "4",
        "6",
        "8",
        "10",
        "12"
      ],
      "colours": [
        "White",
        "Cream"
      ],
      "stock": 11,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Kids' Formal Shirt \u2014 Kapra Corner",
      "seoDescription": "Kids' white formal shirt. Rs. 1,750 (was Rs. 2,400). Low stock.",
      "imageAlt": "Kids' white formal shirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "p-18",
      "sku": "KC-K-005",
      "name": "Charcoal Kids Sweatshirt",
      "slug": "charcoal-kids-sweatshirt",
      "description": "Cosy charcoal sweatshirt for kids with a soft fleece interior and ribbed hem.",
      "shortDescription": "Cosy charcoal kids sweatshirt with fleece interior.",
      "images": [
        "swatch-charcoal"
      ],
      "mainImage": "swatch-charcoal",
      "category": "Kids Collection",
      "subcategory": "Hoodies",
      "brand": "Kapra Corner",
      "originalPrice": 2700,
      "salePrice": null,
      "sizes": [
        "4",
        "6",
        "8",
        "10",
        "12"
      ],
      "colours": [
        "Charcoal"
      ],
      "stock": 19,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": "Charcoal Kids Sweatshirt \u2014 Kapra Corner",
      "seoDescription": "Kids' charcoal sweatshirt. Rs. 2,700. Cash on Delivery available.",
      "imageAlt": "Kids' charcoal sweatshirt by Kapra Corner",
      "createdAt": "2026-12-19T16:45:16.751Z",
      "updatedAt": "2026-12-19T16:45:16.751Z"
    },
    {
      "id": "ec920846-5d16-4a7f-bed5-8673d57d99a2",
      "sku": "KC-E2E-001",
      "name": "E2E Test Product",
      "slug": "e2e-test-product",
      "description": "An e2e test product.",
      "shortDescription": "e2e test short desc.",
      "images": [
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
      ],
      "mainImage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "category": "Men's Collection",
      "subcategory": "Tees",
      "brand": "Kapra Corner",
      "originalPrice": 2500,
      "salePrice": null,
      "sizes": [
        "M",
        "L"
      ],
      "colours": [
        "Forest Green"
      ],
      "stock": 10,
      "status": "active",
      "featured": false,
      "newArrival": false,
      "seoTitle": null,
      "seoDescription": null,
      "imageAlt": null,
      "createdAt": "2026-12-20T04:46:51.132Z",
      "updatedAt": "2026-12-20T04:46:51.132Z"
    }
  ],
  "categories": [
    {
      "id": "cat-men",
      "name": "Men's Collection",
      "slug": "men",
      "description": "Premium shirting, tees and blazers for him, cut in breathable fabrics with a modern edge.",
      "parent": null,
      "image": null,
      "seoTitle": "Men's Clothing Online Pakistan \u2014 Kapra Corner",
      "seoDescription": "Buy premium men's clothing online in Pakistan. Shirts, tees and blazers in forest green, charcoal and cream. Cash on Delivery available.",
      "status": "active",
      "sortOrder": 1
    },
    {
      "id": "cat-women",
      "name": "Women's Collection",
      "slug": "women",
      "description": "Linen kameez, tunics, kurtis and shawls crafted for her, in soft natural fabrics and elegant cuts.",
      "parent": null,
      "image": null,
      "seoTitle": "Women's Clothing Online Pakistan \u2014 Kapra Corner",
      "seoDescription": "Shop women's clothing online in Pakistan \u2014 linen kameez, tunics, kurtis and shawls. Cash on Delivery available.",
      "status": "active",
      "sortOrder": 2
    },
    {
      "id": "cat-kids",
      "name": "Kids Collection",
      "slug": "kids",
      "description": "Comfortable, durable clothing for little ones \u2014 jackets, hoodies, shirts and tees made to play in.",
      "parent": null,
      "image": null,
      "seoTitle": "Kids Clothing Online Pakistan \u2014 Kapra Corner",
      "seoDescription": "Kids clothing online in Pakistan. Jackets, hoodies, shirts and tees for children. Cash on Delivery available.",
      "status": "active",
      "sortOrder": 3
    }
  ],
  "orders": [],
  "customers": [],
  "marquee": [
    {
      "id": "m-1",
      "text": "BIG SALE: UP TO 50% OFF!",
      "enabled": true,
      "background": "#C7473A",
      "color": "#FFFFFF",
      "order": 1
    },
    {
      "id": "m-2",
      "text": "NEW COLLECTION AVAILABLE.",
      "enabled": true,
      "background": "#263C32",
      "color": "#F2EFE7",
      "order": 2
    },
    {
      "id": "m-3",
      "text": "SHOP YOUR FAVOURITE STYLES.",
      "enabled": true,
      "background": "#242424",
      "color": "#FFFFFF",
      "order": 3
    },
    {
      "id": "m-4",
      "text": "SPECIAL DISCOUNTS ON SELECTED PRODUCTS.",
      "enabled": true,
      "background": "#263C32",
      "color": "#F2EFE7",
      "order": 4
    },
    {
      "id": "m-5",
      "text": "CASH ON DELIVERY AVAILABLE.",
      "enabled": true,
      "background": "#F2EFE7",
      "color": "#242424",
      "order": 5
    }
  ],
  "settings": [
    {
      "id": "settings-1",
      "siteName": "Kapra Corner",
      "tagline": "YOUR STYLE. YOUR STORY.",
      "currency": "PKR",
      "deliveryCharge": 150,
      "freeDeliveryThreshold": 3e3,
      "whatsappNumber": "+923497473897",
      "email": "hello@mslabs.online",
      "phone": "+92 349 7473897",
      "address": "",
      "lowStockThreshold": 10
    }
  ],
  "homepage": [
    {
      "id": "homepage-1",
      "announcementEnabled": true,
      "heroTitle": "Your Style. Your Story.",
      "heroSubtitle": "Premium clothing for men, women and kids \u2014 crafted in natural fabrics, delivered across Pakistan.",
      "heroButtonText": "Shop Collections",
      "heroButtonLink": "/shop/products/",
      "sections": {
        "featured": true,
        "newArrivals": true,
        "bestSellers": true,
        "discounts": true,
        "reviews": true,
        "newsletter": true
      }
    }
  ],
  "promotions": [
    {
      "id": "promo-1",
      "title": "Summer Sale",
      "code": "SUMMER50",
      "type": "percent",
      "value": 50,
      "startsAt": null,
      "endsAt": null,
      "status": "active"
    },
    {
      "id": "promo-2",
      "title": "Welcome Discount",
      "code": "WELCOME500",
      "type": "fixed",
      "value": 500,
      "startsAt": null,
      "endsAt": null,
      "status": "active"
    }
  ],
  "faqs": [
    {
      "id": "f-1",
      "question": "Where can I buy affordable clothes online in Pakistan?",
      "answer": "Kapra Corner offers affordable premium clothing online in Pakistan with transparent pricing, and Cash on Delivery is available across major cities. Browse our collections and order at your convenience.",
      "category": "Shopping"
    },
    {
      "id": "f-2",
      "question": "Does Kapra Corner offer Cash on Delivery?",
      "answer": "Yes. Cash on Delivery (COD) is available across Pakistan. You pay the courier when your order is delivered. Some remote areas may not be covered.",
      "category": "Delivery"
    },
    {
      "id": "f-3",
      "question": "What sizes are available?",
      "answer": "Sizes vary by product. Each product page lists the available sizes and colours. If a size is sold out, it is marked out of stock and can be found on the inventory page.",
      "category": "Products"
    },
    {
      "id": "f-4",
      "question": "How long does delivery take?",
      "answer": "Typically 2\u20134 working days within major Pakistani cities such as Karachi, Lahore and Islamabad. Remote areas may take longer. Delivery times are estimates and may vary.",
      "category": "Delivery"
    },
    {
      "id": "f-5",
      "question": "Can I exchange a product?",
      "answer": "Yes, exchanges are available within 30 days of delivery if the item is unworn and in its original packaging. Contact us with your order number to start an exchange.",
      "category": "Returns"
    },
    {
      "id": "f-6",
      "question": "How do I track my order?",
      "answer": "Once your order is confirmed, we will share a tracking or delivery update via phone or WhatsApp. Contact us with your order number for the latest status.",
      "category": "Delivery"
    },
    {
      "id": "f-7",
      "question": "Are the sizes true to size?",
      "answer": "Sizes follow standard sizing for each product. Please check the size guide and measurements on each product page, and contact us before ordering if you are unsure.",
      "category": "Products"
    },
    {
      "id": "f-8",
      "question": "Do you ship to all of Pakistan?",
      "answer": "We ship to major cities and most areas of Pakistan. Some remote locations may not be deliverable; contact us to check availability.",
      "category": "Delivery"
    }
  ],
  "policies": [
    {
      "id": "pol-shipping",
      "key": "shipping",
      "title": "Shipping Policy",
      "updatedAt": "2026-12-19T16:45:16.751Z",
      "body": "<h2>Delivery</h2><p>Kapra Corner delivers within Pakistan. Orders are typically processed within 1\u20132 working days and delivered in 2\u20134 working days within major cities, with longer times possible for remote areas.</p><h2>Delivery charges</h2><p>Delivery is free on orders over Rs. 3,000; a standard fee of Rs. 150 applies below that threshold. Charges are shown at checkout.</p><h2>Cash on Delivery</h2><p>Cash on Delivery is available across Pakistan. You pay the courier when your order is delivered. If a parcel cannot be delivered, the courier will attempt to contact you.</p><h2>Tracking</h2><p>We share a delivery update via phone or WhatsApp once an order ships. Contact us with your order number for the latest status.</p><h2>Issues</h2><p>If a parcel is lost or damaged, contact us within a few days of delivery with your order number so we can assist.</p>"
    },
    {
      "id": "pol-returns",
      "key": "returns",
      "title": "Return and Refund Policy",
      "updatedAt": "2026-12-19T16:45:16.751Z",
      "body": "<h2>Exchanges and returns</h2><p>Exchanges are available within 30 days of delivery for unworn items in original packaging. Refunds are considered per item and condition. Contact us with your order number to start a return.</p><h2>Faulty or damaged items</h2><p>Report faulty or damaged items within 7 days of delivery with photos. We will arrange a replacement or refund as appropriate.</p><h2>Non-returnable items</h2><p>Items that have been worn, washed or altered may not be eligible for exchange or refund unless faulty.</p><h2>Refund timing</h2><p>Refunds are processed once the return is received and checked. Timing depends on the payment method used.</p>"
    },
    {
      "id": "pol-privacy",
      "key": "privacy",
      "title": "Privacy Policy",
      "updatedAt": "2026-12-19T16:45:16.751Z",
      "body": "<h2>Information we collect</h2><p>We collect the details you provide when placing an order, such as name, phone, city and delivery address.</p><h2>How we use it</h2><p>We use your information to process and deliver orders, confirm orders by phone or WhatsApp, and support customer service.</p><h2>Sharing</h2><p>We do not sell personal data. Limited data may be shared with delivery partners needed to fulfil your order.</p><h2>Retention</h2><p>Order data is retained as needed for records, tax and legal purposes.</p><h2>Contact</h2><p>For privacy questions, contact us through the store contact details.</p>"
    },
    {
      "id": "pol-terms",
      "key": "terms",
      "title": "Terms and Conditions",
      "updatedAt": "2026-12-19T16:45:16.751Z",
      "body": "<h2>Using the shop</h2><p>Using this store means you agree to these terms. Products are described accurately, but colours and fit may vary slightly.</p><h2>Orders</h2><p>Orders are confirmed by phone or WhatsApp. Availability and pricing are subject to change until confirmation.</p><h2>Pricing</h2><p>Prices are in Pakistani Rupees (PKR). Delivery charges, if any, are shown at checkout.</p><h2>Purchases</h2><p>By purchasing you confirm you are responsible for the accuracy of your delivery details.</p><h2>Liability</h2><p>We are not liable for indirect losses. This policy is not legal advice; consult a professional for specific legal questions.</p>"
    }
  ],
  "reviews": [],
  "subscribers": []
};

// lib/shop-api.js
var COLLECTIONS = new Set(Object.keys(shopSeed));
var json = /* @__PURE__ */ __name((status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } }), "json");
async function ensureSeeded(env2) {
  await env2.DB.prepare("CREATE TABLE IF NOT EXISTS shop_items (collection TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY (collection, id))").bind().run();
  await env2.DB.prepare("CREATE INDEX IF NOT EXISTS idx_shop_items_collection ON shop_items (collection)").bind().run();
  const row = await env2.DB.prepare("SELECT COUNT(*) AS c FROM shop_items").bind().first();
  if (row && row.c > 0) return;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  for (const [collection, items] of Object.entries(shopSeed)) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (!item || item.id == null) continue;
      await env2.DB.prepare("INSERT OR IGNORE INTO shop_items (collection, id, data, updated_at) VALUES (?,?,?,?)").bind(collection, String(item.id), JSON.stringify(item), now).run();
    }
  }
}
__name(ensureSeeded, "ensureSeeded");
async function onRequest({ request, env: env2 }) {
  const url = new URL(request.url);
  const parts = url.pathname.replace(/^\/api\/shop\/?/, "").split("/").filter(Boolean);
  const collection = parts[0];
  const id = parts[1];
  if (!COLLECTIONS.has(collection)) return json(404, { error: "Not found" });
  try {
    await ensureSeeded(env2);
    if (request.method === "GET" && !id) {
      const { results } = await env2.DB.prepare("SELECT data FROM shop_items WHERE collection = ?").bind(collection).all();
      const items = results.map((r) => JSON.parse(r.data));
      return json(200, { data: items, total: items.length, page: 1, limit: items.length, totalPages: 1 });
    }
    if (request.method === "GET" && id) {
      const row = await env2.DB.prepare("SELECT data FROM shop_items WHERE collection = ? AND id = ?").bind(collection, id).first();
      return row ? json(200, JSON.parse(row.data)) : json(404, { error: "Not found" });
    }
    if (request.method === "POST" && !id) {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return json(400, { error: "Invalid body" });
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const item = { id: crypto.randomUUID(), ...body, createdAt: body.createdAt ?? now, updatedAt: now };
      await env2.DB.prepare("INSERT INTO shop_items (collection, id, data, updated_at) VALUES (?,?,?,?)").bind(collection, item.id, JSON.stringify(item), now).run();
      return json(201, item);
    }
    if (request.method === "PUT" && id) {
      const existing = await env2.DB.prepare("SELECT data FROM shop_items WHERE collection = ? AND id = ?").bind(collection, id).first();
      if (!existing) return json(404, { error: "Not found" });
      const body = await request.json().catch(() => ({}));
      const merged = { ...JSON.parse(existing.data), ...body, id, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
      await env2.DB.prepare("UPDATE shop_items SET data = ?, updated_at = ? WHERE collection = ? AND id = ?").bind(JSON.stringify(merged), merged.updatedAt, collection, id).run();
      return json(200, merged);
    }
    if (request.method === "DELETE" && id) {
      const res = await env2.DB.prepare("DELETE FROM shop_items WHERE collection = ? AND id = ?").bind(collection, id).run();
      if (!res.meta || res.meta.changes === 0) return json(404, { error: "Not found" });
      return json(200, { ok: true });
    }
    return json(405, { error: "Method not allowed" });
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : "Server error" });
  }
}
__name(onRequest, "onRequest");

// ../.wrangler/tmp/pages-aHQhQl/functionsRoutes-0.005303843725074642.mjs
var routes = [
  {
    routePath: "/api/shop/:path*",
    mountPath: "/api/shop",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/lib/shop-api",
    mountPath: "/lib",
    method: "",
    middlewares: [],
    modules: [onRequest]
  }
];

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/path-to-regexp/dist.es2015/index.js
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count3 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count3--;
          if (count3 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count3++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count3)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");

// ../../../../../../opt/homebrew/lib/node_modules/wrangler/templates/pages-template-worker.ts
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
export {
  pages_template_worker_default as default
};
