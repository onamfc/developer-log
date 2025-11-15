# @onamfc/developer-log

A lightweight wrapper for all `console` methods that automatically suppresses output in production environments and supports optional tag-based filtering in development.

## Installation

```bash
npm install @onamfc/developer-log
```

## Usage

Import and use just like you would use the native `console` object:

```typescript
import { dev } from '@onamfc/developer-log';

// Basic logging
dev.log('Hello, world!');
dev.error('An error occurred');
dev.warn('This is a warning');
dev.info('Informational message');
dev.debug('Debug information');

// Logging with tags for filtering (optional)
dev.log('Database connected', { tag: 'database' });
dev.error('API request failed', error, { tag: 'api' });
dev.warn('Cache miss', cacheKey, { tag: 'cache' });

// Advanced methods
dev.table([{ name: 'John', age: 30 }, { name: 'Jane', age: 25 }]);
dev.trace('Stack trace');
dev.dir({ foo: 'bar' });

// Grouping
dev.group('My Group');
dev.log('Inside group');
dev.groupEnd();

dev.groupCollapsed('Collapsed Group');
dev.log('Hidden by default');
dev.groupEnd();

// Timing
dev.time('operation');
// ... your code ...
dev.timeEnd('operation');
dev.timeLog('operation', 'Checkpoint');

// Counting
dev.count('clicks');
dev.count('clicks');
dev.countReset('clicks');

// Assertions
dev.assert(value === expected, 'Values do not match');

// Other methods
dev.clear();
dev.dirxml(document.body);
```

### Default Export

You can also use the default export:

```typescript
import dev from '@onamfc/developer-log';

dev.log('Using default export');
```

## How it Works
The package checks `process.env.NODE_ENV` and suppresses all output when it equals `'production'`. In all other environments (development, test, etc.), it behaves exactly like the native `console` methods.

## Tag-Based Filtering

Control which logs are displayed during development using optional tags. This is useful for filtering logs by category, feature, or component.

### Configuration

**Option 1: Programmatic Configuration**

```typescript
import { dev } from '@onamfc/developer-log';

// Configure which tags to show
dev.configure({ enabledTags: ['database', 'api', 'auth'] });
```

**Option 2: Load from Config File**

Create a config file (e.g., `dev-log.config.json`):

```json
{
  "enabledTags": ["database", "api", "auth"]
}
```

Then load it in your application:

```typescript
import { dev } from '@onamfc/developer-log';

dev.loadConfig('./dev-log.config.json');
```

### Using Tags

Add a tag by passing an options object as the last parameter:

```typescript
// Tagged logs - only show if tag is enabled
dev.log('Database query executed', result, { tag: 'database' });
dev.error('API request failed', error, { tag: 'api' });
dev.warn('Authentication timeout', { tag: 'auth' });

// Untagged logs - always show regardless of configuration
dev.log('Application started');
dev.error('Critical error occurred', error);
```

### Filtering Behavior

- **No configuration**: All logs (tagged and untagged) are displayed
- **With configuration**: Only untagged logs and logs with enabled tags are displayed
- **Production environment**: All logs are suppressed (tags have no effect)

### Practical Examples

**Scenario 1: Debugging a specific feature**

```typescript
// Your codebase has logs for various features
dev.log('Fetching user profile', { tag: 'profile' });
dev.log('Loading dashboard data', { tag: 'dashboard' });
dev.log('Syncing notifications', { tag: 'notifications' });

// Only debug the profile feature
dev.configure({ enabledTags: ['profile'] });
// Now only profile-related logs will show
```

**Scenario 2: Microservices or multi-component apps**

```typescript
// Different services/components use different tags
dev.log('Auth service started', { tag: 'auth-service' });
dev.log('Payment service started', { tag: 'payment-service' });
dev.error('Email service error', error, { tag: 'email-service' });

// Focus on payment-related issues
dev.configure({ enabledTags: ['payment-service'] });
```

**Scenario 3: Development vs Testing**

```typescript
// In your main app entry point
if (process.env.DEBUG_TAGS) {
  dev.configure({
    enabledTags: process.env.DEBUG_TAGS.split(',')
  });
}

// Run with: DEBUG_TAGS=database,api npm start
// Only database and api logs will show
```

### Supported Methods

All standard console methods are supported:

- `log` - General logging
- `error` - Error messages
- `warn` - Warning messages
- `info` - Informational messages
- `debug` - Debug messages
- `trace` - Stack trace
- `table` - Tabular data
- `dir` - Object inspection
- `dirxml` - XML/HTML element inspection
- `group` - Create a message group
- `groupCollapsed` - Create a collapsed message group
- `groupEnd` - End a message group
- `clear` - Clear the console
- `count` - Count occurrences
- `countReset` - Reset counter
- `assert` - Assertion testing
- `time` - Start a timer
- `timeEnd` - End a timer
- `timeLog` - Log elapsed time

## Why Use This?

- **Clean production builds**: No need to manually remove debug statements
- **Granular log control**: Filter logs by category/feature using tags during development
- **Reduce noise**: Focus on relevant logs without commenting out code
- **Type-safe**: Full TypeScript support
- **Zero dependencies**: Lightweight and efficient
- **Drop-in replacement**: Works exactly like `console` in development
- **Performance**: No overhead in production (all methods are no-ops)
- **Flexible filtering**: Configure via code or config file

## Migration from console

Simply replace `console` with `dev`:

```typescript
// Before
console.log('Debug message');
console.error('Error message');
console.table(data);

// After
import { dev } from '@onamfc/developer-log';

dev.log('Debug message');
dev.error('Error message');
dev.table(data);
```

**Optional: Add tags for better log organization**

```typescript
// After migration, optionally add tags
dev.log('User authenticated', user, { tag: 'auth' });
dev.error('Database query failed', error, { tag: 'database' });
dev.warn('Rate limit approaching', metrics, { tag: 'api' });

// Configure to show only specific tags
dev.configure({ enabledTags: ['auth', 'database'] });
// Now only 'auth' and 'database' logs will show, 'api' will be hidden
```

## TypeScript

This package is written in TypeScript and includes type definitions out of the box.

## License

MIT
