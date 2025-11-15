type LogMethod = (...args: any[]) => void;

interface LogOptions {
  tag?: string;
}

interface Config {
  enabledTags?: string[];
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
let enabledTags: Set<string> | null = null;

const configure = (config: Config): void => {
  if (config.enabledTags) {
    enabledTags = new Set(config.enabledTags);
  } else {
    enabledTags = null;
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

    // If no config is set, show all tagged logs
    if (enabledTags === null) {
      consoleMethod(...filteredArgs);
      return;
    }

    // If tag is in enabled tags, show it
    if (enabledTags.has(tag)) {
      consoleMethod(...filteredArgs);
    }
    // Otherwise, skip (noop)
  };
};

// Attempt to auto-load config file at module initialization
autoLoadConfig();

export const dev: Dev = {
  log: createLogMethod(console.log.bind(console)),
  error: createLogMethod(console.error.bind(console)),
  warn: createLogMethod(console.warn.bind(console)),
  info: createLogMethod(console.info.bind(console)),
  debug: createLogMethod(console.debug.bind(console)),
  trace: createLogMethod(console.trace.bind(console)),
  table: createLogMethod(console.table.bind(console)),
  dir: createLogMethod(console.dir.bind(console)),
  dirxml: createLogMethod(console.dirxml.bind(console)),
  group: createLogMethod(console.group.bind(console)),
  groupCollapsed: createLogMethod(console.groupCollapsed.bind(console)),
  groupEnd: createLogMethod(console.groupEnd.bind(console)),
  clear: createLogMethod(console.clear.bind(console)),
  count: createLogMethod(console.count.bind(console)),
  countReset: createLogMethod(console.countReset.bind(console)),
  assert: createLogMethod(console.assert.bind(console)),
  time: createLogMethod(console.time.bind(console)),
  timeEnd: createLogMethod(console.timeEnd.bind(console)),
  timeLog: createLogMethod(console.timeLog.bind(console)),
  configure,
  loadConfig,
};

export default dev;
