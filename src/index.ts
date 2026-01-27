type LogMethod = (...args: any[]) => void;

interface LogOptions {
  tag?: string;
}

interface Config {
  disabledTags?: string[];
}

interface Dev {
  log: LogMethod;
  error: LogMethod;
  warn: LogMethod;
  info: LogMethod;
  debug: LogMethod;
  trace: LogMethod;
  table: LogMethod;
  dir: LogMethod;
  dirxml: LogMethod;
  group: LogMethod;
  groupCollapsed: LogMethod;
  groupEnd: LogMethod;
  clear: LogMethod;
  count: LogMethod;
  countReset: LogMethod;
  assert: LogMethod;
  time: LogMethod;
  timeEnd: LogMethod;
  timeLog: LogMethod;
  configure: (config: Config) => void;
  loadConfig: (filePath: string) => void;
}

const isProduction = (): boolean => {
  if (typeof process !== 'undefined' && process.env) {
    return process.env.NODE_ENV === 'production';
  }
  return false;
};

// Check if we're in a Node.js environment with fs/path modules available
const isNodeEnvironment = (): boolean => {
  try {
    return (
      typeof process !== 'undefined' &&
      typeof process.versions !== 'undefined' &&
      typeof process.versions.node !== 'undefined'
    );
  } catch {
    return false;
  }
};

const noop = (): void => {};

// Configuration state
let disabledTags: Set<string> | null = null;

const configure = (config: Config): void => {
  if (config.disabledTags) {
    disabledTags = new Set(config.disabledTags);
  } else {
    disabledTags = null;
  }
};

const loadConfig = (filePath: string): void => {
  if (!isNodeEnvironment()) {
    console.warn('loadConfig() is only available in Node.js environments');
    return;
  }

  try {
    // Dynamic require to avoid issues in non-Node environments
    const fs = require('fs');
    const path = require('path');

    const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    const config: Config = JSON.parse(fileContent);
    configure(config);
  } catch (error) {
    console.error(`Failed to load config from ${filePath}:`, error);
  }
};

// Auto-load config file if it exists (runs at module load time in non-production)
const autoLoadConfig = (): void => {
  // Only attempt auto-load in non-production and when in Node.js environment
  if (isProduction() || !isNodeEnvironment()) {
    return;
  }

  try {
    // Dynamic require to avoid issues in non-Node environments
    const fs = require('fs');
    const path = require('path');

    const configFileNames = [
      'dev-log.config.json',
      '.devlogrc.json',
      '.devlogrc'
    ];

    for (const fileName of configFileNames) {
      try {
        const configPath = path.resolve(process.cwd(), fileName);
        if (fs.existsSync(configPath)) {
          const fileContent = fs.readFileSync(configPath, 'utf-8');
          const config: Config = JSON.parse(fileContent);
          configure(config);
          return; // Stop after loading the first config file found
        }
      } catch (error) {
        // Silently ignore errors during auto-load
        // Users can still use dev.loadConfig() for explicit loading with error messages
      }
    }
  } catch (error) {
    // Silently fail if fs/path modules are not available (e.g., in React Native)
  }
};

// Helper to check if last argument is a tag options object
const extractTagFromArgs = (args: any[]): { filteredArgs: any[]; tag: string | null } => {
  if (args.length === 0) {
    return { filteredArgs: args, tag: null };
  }

  const lastArg = args[args.length - 1];

  // Check if last argument is a plain object with a tag property
  if (
    lastArg &&
    typeof lastArg === 'object' &&
    !Array.isArray(lastArg) &&
    Object.prototype.toString.call(lastArg) === '[object Object]' &&
    'tag' in lastArg &&
    typeof lastArg.tag === 'string'
  ) {
    return {
      filteredArgs: args.slice(0, -1),
      tag: lastArg.tag
    };
  }

  return { filteredArgs: args, tag: null };
};

// Wrapper function that handles tag filtering
const createLogMethod = (consoleMethod: (...args: any[]) => void): LogMethod => {
  if (isProduction()) {
    return noop;
  }

  return (...args: any[]): void => {
    const { filteredArgs, tag } = extractTagFromArgs(args);

    // If no tag, always show
    if (tag === null) {
      consoleMethod(...args);
      return;
    }

    // If disabledTags is set, hide only disabled tags
    if (disabledTags !== null && disabledTags.has(tag)) {
      return; // Skip this log (it's disabled)
    }

    // Show all other logs (no config or tag not disabled)
    consoleMethod(...filteredArgs);
  };
};

// Attempt to auto-load config file at module initialization
autoLoadConfig();

// Helper to safely bind console methods (some may not exist in React Native)
const bindConsoleMethod = (methodName: string): ((...args: any[]) => void) => {
  const method = (console as any)[methodName];
  if (typeof method === 'function') {
    return method.bind(console);
  }
  // Fallback to console.log if available, otherwise noop
  return typeof console.log === 'function' ? console.log.bind(console) : noop;
};

export const dev: Dev = {
  log: createLogMethod(bindConsoleMethod('log')),
  error: createLogMethod(bindConsoleMethod('error')),
  warn: createLogMethod(bindConsoleMethod('warn')),
  info: createLogMethod(bindConsoleMethod('info')),
  debug: createLogMethod(bindConsoleMethod('debug')),
  trace: createLogMethod(bindConsoleMethod('trace')),
  table: createLogMethod(bindConsoleMethod('table')),
  dir: createLogMethod(bindConsoleMethod('dir')),
  dirxml: createLogMethod(bindConsoleMethod('dirxml')),
  group: createLogMethod(bindConsoleMethod('group')),
  groupCollapsed: createLogMethod(bindConsoleMethod('groupCollapsed')),
  groupEnd: createLogMethod(bindConsoleMethod('groupEnd')),
  clear: createLogMethod(bindConsoleMethod('clear')),
  count: createLogMethod(bindConsoleMethod('count')),
  countReset: createLogMethod(bindConsoleMethod('countReset')),
  assert: createLogMethod(bindConsoleMethod('assert')),
  time: createLogMethod(bindConsoleMethod('time')),
  timeEnd: createLogMethod(bindConsoleMethod('timeEnd')),
  timeLog: createLogMethod(bindConsoleMethod('timeLog')),
  configure,
  loadConfig,
};

export default dev;
