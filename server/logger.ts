import fs from 'fs';
import path from 'path';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'server.log');
const ENABLE_FILE_LOG = process.env.LOG_TO_FILE !== 'false';

// Ensure log directory exists
if (ENABLE_FILE_LOG) {
  try { fs.mkdirSync(LOG_DIR, { recursive: true }); } catch {}
}

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

function timestamp(): string {
  return new Date().toISOString();
}

function formatMessage(level: LogLevel, context: string, message: string, meta?: Record<string, any>): string {
  const metaStr = meta ? ' ' + JSON.stringify(meta) : '';
  return `[${timestamp()}] [${level}] [${context}] ${message}${metaStr}`;
}

function write(level: LogLevel, context: string, message: string, meta?: Record<string, any>) {
  const line = formatMessage(level, context, message, meta);

  // Console output (always)
  switch (level) {
    case 'ERROR': console.error(line); break;
    case 'WARN': console.warn(line); break;
    case 'DEBUG': if (process.env.LOG_LEVEL === 'debug') console.log(line); break;
    default: console.log(line);
  }

  // File output
  if (ENABLE_FILE_LOG) {
    try { fs.appendFileSync(LOG_FILE, line + '\n'); } catch {}
  }
}

export const logger = {
  info: (ctx: string, msg: string, meta?: Record<string, any>) => write('INFO', ctx, msg, meta),
  warn: (ctx: string, msg: string, meta?: Record<string, any>) => write('WARN', ctx, msg, meta),
  error: (ctx: string, msg: string, meta?: Record<string, any>) => write('ERROR', ctx, msg, meta),
  debug: (ctx: string, msg: string, meta?: Record<string, any>) => write('DEBUG', ctx, msg, meta),
};
