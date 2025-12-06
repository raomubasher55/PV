type LogLevel = 'debug' | 'info' | 'error';

class Logger {
  private levelPriority: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    error: 2,
  };

  constructor(private level: LogLevel = 'info') {}

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(message: string, meta?: unknown): void {
    if (this.shouldLog('debug')) {
      // eslint-disable-next-line no-console
      console.debug(this.format('DEBUG', message), meta ?? '');
    }
  }

  info(message: string, meta?: unknown): void {
    if (this.shouldLog('info')) {
      // eslint-disable-next-line no-console
      console.info(this.format('INFO', message), meta ?? '');
    }
  }

  error(message: string, meta?: unknown): void {
    if (this.shouldLog('error')) {
      // eslint-disable-next-line no-console
      console.error(this.format('ERROR', message), meta ?? '');
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levelPriority[level] >= this.levelPriority[this.level];
  }

  private format(level: string, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}`;
  }
}

export const logger = new Logger('info');
