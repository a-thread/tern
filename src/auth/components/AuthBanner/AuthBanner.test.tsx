import React from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { render } from '@testing-library/react-native';

import { AuthBanner, BannerVariant } from './AuthBanner';

describe('AuthBanner', () => {
  it('is read out by VoiceOver when an error appears', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const announce = jest.mocked(
      AccessibilityInfo.announceForAccessibilityWithOptions,
    );
    const ui = render(
      <AuthBanner variant={BannerVariant.Error} message={null} />,
    );
    expect(announce).not.toHaveBeenCalled();
    ui.rerender(
      <AuthBanner variant={BannerVariant.Error} message='Wrong password' />,
    );
    expect(announce).toHaveBeenCalledWith('Wrong password', { queue: true });
  });
});
