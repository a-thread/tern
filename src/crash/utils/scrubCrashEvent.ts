import type { ErrorEvent, Exception } from '@sentry/react-native';

export class ScrubLimits {
  static readonly MAX_MESSAGE_LENGTH = 200;
}

class CrashContexts {
  /** What an event may still say about the phone and the app; anything else is left behind. */
  static readonly KEPT_CONTEXTS = [
    'app',
    'device',
    'os',
    'runtime',
    'react_native_context',
    'ota_updates',
  ];
  /** Identifiers, the phone's name (often its owner's), and what was allowed. */
  static readonly DROPPED_CONTEXT_KEYS = [
    'id',
    'name',
    'device_app_hash',
    // Says whether health and camera access were granted.
    'permissions',
  ];
}

/**
 * An error message without what it might quote: it can carry a search, a row or an address.
 * Property names stay, since "Cannot read property 'map'" is what makes a crash fixable.
 */
export function scrubMessage(message: string): string {
  // A thrown object, stringified (a database error carries the row it rejected).
  if (/^\s*[{[]/.test(message)) return '[data]';
  return (
    message
      .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, '[url]')
      .replace(/\S+@\S+\.\S+/g, '[email]')
      .replace(/=\s*\(.*?\)/g, '=([data])')
      // A quote after a letter is an apostrophe ("Can't"), not the start of quoted text.
      .replace(
        /(^|[^a-z])(["'`])(.*?)\2(?![a-z])/gi,
        (match, before, quote, quoted, at: number, all: string) =>
          /(property|method)$/i.test(all.slice(0, at)) &&
          /^[A-Za-z_$][\w$]*$/.test(quoted)
            ? match
            : `${before}${quote}[data]${quote}`,
      )
      .replace(/\d+([.,:-]\d+)*/g, 'N')
      .slice(0, ScrubLimits.MAX_MESSAGE_LENGTH)
  );
}

function scrubException({
  type,
  value,
  module,
  thread_id,
  mechanism,
  stacktrace,
}: Exception): Exception {
  return {
    type,
    value: value === undefined ? undefined : scrubMessage(value),
    module,
    thread_id,
    mechanism: mechanism && { ...mechanism, data: undefined },
    stacktrace: stacktrace && {
      ...stacktrace,
      frames: stacktrace.frames?.map((frame) => ({
        ...frame,
        vars: undefined,
      })),
    },
  };
}

function scrubContexts(
  contexts: ErrorEvent['contexts'] = {},
): ErrorEvent['contexts'] {
  return Object.fromEntries(
    Object.entries(contexts)
      .filter(([key]) => CrashContexts.KEPT_CONTEXTS.includes(key))
      .map(([key, context]) => [
        key,
        Object.fromEntries(
          Object.entries(context ?? {}).filter(
            // The OS and runtime are identified by their name.
            ([field]) =>
              (key !== 'app' && key !== 'device') ||
              !CrashContexts.DROPPED_CONTEXT_KEYS.includes(field),
          ),
        ),
      ]),
  );
}

/**
 * A crash event rebuilt from the fields worth sending, so whatever the SDK adds next (user,
 * breadcrumbs, request, extra) stays on the phone unless it's listed here.
 */
export function scrubCrashEvent(event: ErrorEvent): ErrorEvent {
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    release: event.release,
    dist: event.dist,
    environment: event.environment,
    sdk: event.sdk,
    tags: event.tags,
    modules: event.modules,
    debug_meta: event.debug_meta,
    contexts: scrubContexts(event.contexts),
    message:
      event.message === undefined ? undefined : scrubMessage(event.message),
    exception: event.exception && {
      values: event.exception.values?.map(scrubException),
    },
  };
}
