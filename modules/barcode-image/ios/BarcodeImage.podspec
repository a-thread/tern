Pod::Spec.new do |s|
  s.name           = 'BarcodeImage'
  s.version        = '1.0.0'
  s.summary        = 'Reads a retail barcode from a photo'
  s.author         = 'Purlieus LLC'
  s.homepage       = 'https://github.com/expo/expo'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
