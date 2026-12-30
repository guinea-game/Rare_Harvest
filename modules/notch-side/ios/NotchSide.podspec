Pod::Spec.new do |s|
  s.name           = 'NotchSide'
  s.version        = '1.0.0'
  s.summary        = '가로 화면에서 노치(다이내믹 아일랜드)가 어느 쪽인지 알려 준다.'
  s.author         = ''
  s.homepage       = 'https://example.invalid'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,swift}'
end
