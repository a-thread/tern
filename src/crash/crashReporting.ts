import type * as SentrySdk from '@sentry/react-native';
import { scrubCrashEvent } from './utils/scrubCrashEvent';

/** The SDK's default integrations that serve a crash report; the rest watch what people do. */
const KEPT_INTEGRATIONS = [
  'InboundFilters',
  'FunctionToString',
  'Dedupe',
  'NativeLinkedErrors',
  'Release',
  'EventOrigin',
  'SdkInfo',
  'ReactNativeInfo',
  'RewriteFrames',
  'DebugMeta',
  'DeviceContext',
  'ModulesLoader',
  'ExpoContext',
  'PrimitiveTagIntegration',
];

let sentry: typeof SentrySdk | null = null;

/** Whether this build sends crash reports on its own. */
export function isCrashReportingOn(): boolean {
  return sentry !== null;
}

/**
 * Starts Sentry for crashes only: this is a health app. With no DSN the SDK isn't even loaded.
 * Call before installFatalHandler, so its handler wraps Sentry's rather than the reverse.
 */
export function startCrashReporting(
  dsn: string | undefined = process.env.EXPO_PUBLIC_SENTRY_DSN,
): void {
  if (sentry || !dsn) return;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const sdk: typeof SentrySdk = require('@sentry/react-native');
  sdk.init({
    dsn,
    sendDefaultPii: false,
    // Native crashes skip beforeSend, so breadcrumbs are never collected at all.
    maxBreadcrumbs: 0,
    beforeBreadcrumb: () => null,
    beforeSend: scrubCrashEvent,
    attachScreenshot: false,
    attachViewHierarchy: false,
    enableAutoSessionTracking: false,
    enableAutoPerformanceTracing: false,
    enableCaptureFailedRequests: false,
    enableAppHangTracking: false,
    sendClientReports: false,
    integrations: (defaults) => [
      ...defaults.filter(({ name }) => KEPT_INTEGRATIONS.includes(name)),
      // A rejected promise doesn't crash the app.
      sdk.reactNativeErrorHandlersIntegration({ onunhandledrejection: false }),
    ],
  });
  // Without a user, the native SDKs stamp crashes with a random per-install id.
  sdk.setUser({ id: 'anonymous' });
  sentry = sdk;
}

/** Reports an error the crash screen caught, which Sentry would otherwise never see. */
export function reportCrash(error: Error): void {
  sentry?.captureException(error, { level: 'fatal' });
}

/** Tests only: forget that it started. */
export function resetCrashReportingForTests(): void {
  sentry = null;
}
