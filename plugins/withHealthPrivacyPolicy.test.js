import { LegalUrls } from '../src/shared/components/LegalLinks/utils/legalLinks';
import {
  activitySource,
  PRIVACY_URL,
  pointAtPolicy,
} from './withHealthPrivacyPolicy';

const RATIONALE = 'androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE';
const named = (name) => ({ $: { 'android:name': name } });

/** The manifest as react-native-health-connect leaves it. */
const manifest = () => ({
  application: [
    {
      activity: [
        {
          ...named('.MainActivity'),
          'intent-filter': [
            { action: [named('android.intent.action.MAIN')] },
            { action: [named(RATIONALE)] },
          ],
        },
      ],
      'activity-alias': [
        {
          $: {
            'android:name': 'ViewPermissionUsageActivity',
            'android:targetActivity': '.MainActivity',
          },
        },
      ],
    },
  ],
});

const rationaleActivities = (app) =>
  app.activity
    .filter((a) =>
      a['intent-filter']?.some((f) =>
        f.action.some((x) => x.$['android:name'] === RATIONALE),
      ),
    )
    .map((a) => a.$['android:name']);

it('sends both Health Connect privacy links to the policy screen', () => {
  const app = pointAtPolicy(manifest()).application[0];
  expect(rationaleActivities(app)).toEqual(['.HealthPrivacyActivity']);
  expect(app['activity-alias'][0].$['android:targetActivity']).toBe(
    '.HealthPrivacyActivity',
  );
  // The main screen still launches the app.
  expect(app.activity[0]['intent-filter']).toHaveLength(1);
});

it('adds the screen once however often it runs', () => {
  const app = pointAtPolicy(pointAtPolicy(manifest())).application[0];
  expect(app.activity).toHaveLength(2);
});

it('says so when the health plugin has not run first', () => {
  expect(() => pointAtPolicy({ application: [{}] })).toThrow(
    'before react-native-health-connect',
  );
});

it('opens the same policy as the app links to', () => {
  expect(PRIVACY_URL).toBe(LegalUrls.PRIVACY);
  expect(activitySource('com.example')).toContain(`"${PRIVACY_URL}$page"`);
});
