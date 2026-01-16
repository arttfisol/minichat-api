import fs from 'fs'
import { createLogger, format, transports, type Logger, type transport, type Logform } from 'winston'
import 'winston-daily-rotate-file'

const logDir = './logs'

// Create the log directory if it does not exist
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir)
}

type LogMessage = string | number | boolean | object | null | undefined | Error

class Logs {
  private _format: Logform.Format
  private _allTransports: transport[]
  private _logs: Logger
  public stream: {
    write: (message: string, encoding: string) => void
  }

  constructor() {
    this._format = format.printf(info => `${info.timestamp} ${info.level.padEnd(info.level.length <= 7 ? 7 : 17, ' ')}: ${info.message}`)
    this._allTransports = [
      new transports.Console({
        format: format.combine(
          format.colorize(),
          this._format
        )
      })
    ]



    if (process.env.NODE_ENV === 'production' || process.env.ENABLE_LOG_FILE === 'true') {
      this._allTransports.push(new transports.DailyRotateFile({
        filename: `${logDir}/%DATE%.log`,
        datePattern: 'YYYYMMDD',
        format: format.combine(
          this._format
        )
      }))
    }

    this._logs = createLogger({
      level: 'silly',
      format: format.combine(
        format.timestamp()
      ),
      transports: this._allTransports,
      silent: this._allTransports.length === 0
    })

    this.stream = {
      write: (message: string) => {
        this._logs.info(message.trim())
      }
    }
  }

  error(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.error(msg)
  }

  warn(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.warn(msg)
  }

  info(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.info(msg)
  }

  http(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.http(msg)
  }

  verbose(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.verbose(msg)
  }

  debug(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.debug(msg)
  }

  silly(...messages: LogMessage[]) {
    const msg = this._parse(messages)
    this._logs.silly(msg)
  }

  _parse(messages: LogMessage[]) {
    const arr = messages.map((msg: LogMessage) => {
      // Handle null and undefined
      if (msg === null) {
        return 'null'
      }
      if (msg === undefined) {
        return 'undefined'
      }

      // Handle Error objects specially
      if (msg instanceof Error) {
        return `${msg.name}: ${msg.message}${msg.stack ? '\n' + msg.stack : ''}`
      }

      // Handle objects and arrays
      if (typeof msg === 'object') {
        try {
          return JSON.stringify(msg, null, 2)
        } catch (error) {
          return '[Circular Object]'
        }
      }

      // Handle primitives (string, number, boolean)
      return String(msg)
    })

    return arr.join(' ')  // Join with space instead of empty string
  }
}

export default new Logs()
