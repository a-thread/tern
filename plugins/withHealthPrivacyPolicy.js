const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
} = require('expo/config-plugins');

// Health Connect's "privacy policy" link launches the app. react-native-health-connect points it
// at the main screen, which shows nothing of the sort, so a screen of its own opens the policy.
// List this before react-native-health-connect in app.json: manifest mods run last-listed first,
// and this one moves what that one adds.

/** The same page as `LegalUrls.PRIVACY` (a test checks). */
const PRIVACY_URL = 'https://purlieus.dev/tern/privacy/';
const NAME = 'HealthPrivacyActivity';
const RATIONALE = 'androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE';
const ALIAS = 'ViewPermissionUsageActivity';

const isRationale = (filter) =>
  (filter.action ?? []).some((a) => a.$['android:name'] === RATIONALE);

/** Moves both ways into the policy (Android 13 and older, 14 and newer) to the new screen. */
function pointAtPolicy(manifest) {
  const app = manifest.application[0];
  const activities = (app.activity ??= []);
  for (const activity of activities) {
    if (activity['intent-filter']) {
      activity['intent-filter'] = activity['intent-filter'].filter(
        (f) => !isRationale(f),
      );
    }
  }

  const alias = (app['activity-alias'] ?? []).find(
    (a) => a.$['android:name'] === ALIAS,
  );
  if (!alias) {
    throw new Error(
      `${ALIAS} not found: list this plugin before react-native-health-connect`,
    );
  }
  alias.$['android:targetActivity'] = `.${NAME}`;

  if (!activities.some((a) => a.$['android:name'] === `.${NAME}`)) {
    activities.push({
      $: {
        'android:name': `.${NAME}`,
        'android:exported': 'true',
        'android:theme': '@android:style/Theme.NoDisplay',
      },
      'intent-filter': [{ action: [{ $: { 'android:name': RATIONALE } }] }],
    });
  }
  return manifest;
}

/** Opens the policy in the phone's language, then gets out of the way. */
const activitySource = (packageName) => `package ${packageName}

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast

class ${NAME} : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val page = when (resources.configuration.locales[0].language) {
      "es" -> "es/"
      "pt" -> "pt/"
      else -> ""
    }
    val url = "${PRIVACY_URL}$page"
    try {
      startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    } catch (e: ActivityNotFoundException) {
      // No browser: at least say where to read it.
      Toast.makeText(this, url, Toast.LENGTH_LONG).show()
    }
    finish()
  }
}
`;

const withActivityFile = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      const packageName = mod.android.package;
      const dir = path.join(
        mod.modRequest.platformProjectRoot,
        'app/src/main/java',
        ...packageName.split('.'),
      );
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, `${NAME}.kt`),
        activitySource(packageName),
      );
      return mod;
    },
  ]);

module.exports = function withHealthPrivacyPolicy(config) {
  return withAndroidManifest(withActivityFile(config), (mod) => {
    pointAtPolicy(mod.modResults.manifest);
    return mod;
  });
};
Object.assign(module.exports, { PRIVACY_URL, pointAtPolicy, activitySource });
