const { withPodfile } = require('expo/config-plugins');

// Xcode's compilation cache, which covers Swift (ccache doesn't), for the pods. Only on when
// XCODE_CAS_PATH is set, as build-ios does.
const HOOK = /post_install do \|installer\|\n/;
const SNIPPET = `    if ENV['XCODE_CAS_PATH'].to_s != ''
      installer.pods_project.targets.each do |target|
        target.build_configurations.each do |build|
          build.build_settings['COMPILATION_CACHE_ENABLE_CACHING'] = 'YES'
          build.build_settings['COMPILATION_CACHE_CAS_PATH'] = ENV['XCODE_CAS_PATH']
        end
      end
    end
`;

module.exports = function withXcodeCompilationCache(config) {
  return withPodfile(config, (mod) => {
    const podfile = mod.modResults.contents;
    if (podfile.includes('COMPILATION_CACHE_ENABLE_CACHING')) return mod;
    if (!HOOK.test(podfile)) {
      throw new Error(
        'withXcodeCompilationCache: no post_install block in ios/Podfile',
      );
    }
    mod.modResults.contents = podfile.replace(HOOK, (hook) => hook + SNIPPET);
    return mod;
  });
};
