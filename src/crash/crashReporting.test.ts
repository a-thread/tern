import {
  isCrashReportingOn,
  reportCrash,
  resetCrashReportingForTests,
  startCrashReporting,
} from './crashReporting';
import { scrubCrashEvent } from './utils/scrubCrashEvent';

const mockSentry = {
  init: jest.fn(),
  setUser: jest.fn(),
  captureException: jest.fn(),
  reactNativeErrorHandlersIntegration: jest.fn(() => ({ name: 'Errors' })),
};
jest.mock('@sentry/react-native', () => mockSentry);

beforeEach(() => {
  resetCrashReportingForTests();
  jest.clearAllMocks();
});

it('does nothing without a DSN', () => {
  startCrashReporting('');
  reportCrash(new Error('boom'));
  expect(isCrashReportingOn()).toBe(false);
  expect(mockSentry.init).not.toHaveBeenCalled();
  expect(mockSentry.captureException).not.toHaveBeenCalled();
});

it('sends crashes only', () => {
  startCrashReporting('https://key@o1.ingest.sentry.io/1');
  const options = mockSentry.init.mock.calls[0][0];
  expect(options).toMatchObject({
    sendDefaultPii: false,
    maxBreadcrumbs: 0,
    attachScreenshot: false,
    attachViewHierarchy: false,
    enableAutoSessionTracking: false,
    beforeSend: scrubCrashEvent,
  });
  expect(options.tracesSampleRate).toBeUndefined();
  expect(options.replaysOnErrorSampleRate).toBeUndefined();
  expect(options.beforeBreadcrumb()).toBeNull();
  expect(
    options.integrations([{ name: 'Breadcrumbs' }, { name: 'Dedupe' }]),
  ).toEqual([{ name: 'Dedupe' }, { name: 'Errors' }]);

  const error = new Error('boom');
  reportCrash(error);
  expect(mockSentry.captureException).toHaveBeenCalledWith(error, {
    level: 'fatal',
  });
});
