/**
 * Made-up friends for local testing, never written to the server. Needs `__DEV__` and
 * `EXPO_PUBLIC_SAMPLE_FRIENDS=1`, spelled out so Expo can inline it.
 */
export const sampleFriends = () =>
  __DEV__ && process.env.EXPO_PUBLIC_SAMPLE_FRIENDS === '1';
