import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  type Trial,
  TrialUnit,
} from '../../domain/subscription/models/subscription';
import { createMemorySubscriptionRepository } from '../../domain/subscription/subscription.repository';
import { SubscriptionProvider } from '../../domain/subscription/SubscriptionContext';
import * as planChoice from './components/PlanChoice/PlanChoice';
import PaywallScreen from './PaywallScreen';

const REMINDER = /Tern reminds you 3 days before the free trial ends/;

/** The paywall with the yearly plan, chosen to start with, offering `trial`. */
async function paywall(trial?: Trial) {
  const repo = createMemorySubscriptionRepository();
  const [yearly] = await repo.plans();
  repo.plans = async () => [{ ...yearly, trial }];
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <SubscriptionProvider repo={repo} userId={null}>
        <PaywallScreen onBack={jest.fn()} />
      </SubscriptionProvider>
    </SafeAreaProvider>,
  );
  await screen.findByLabelText(/^Yearly/);
}

describe('PaywallScreen free trial', () => {
  // The button and reminder follow the chosen plan, so plans with none chosen read "Continue".
  it('never draws the plans before one is chosen', async () => {
    const drawn = jest.spyOn(planChoice, 'PlanChoice');
    await paywall({ count: 1, unit: TrialUnit.Month });
    expect(drawn.mock.calls.map(([props]) => props.chosen)).not.toContain(
      false,
    );
    drawn.mockRestore();
  });

  it('says what is free, what follows and that a reminder comes', async () => {
    await paywall({ count: 1, unit: TrialUnit.Month });
    expect(screen.getByText('1 month free, then $39.99 a year')).toBeTruthy();
    expect(screen.getByText('Start free trial')).toBeTruthy();
    expect(screen.getByText(REMINDER)).toBeTruthy();
  });

  it('promises no reminder for a trial too short for one', async () => {
    await paywall({ count: 3, unit: TrialUnit.Day });
    expect(screen.getByText('3 days free, then $39.99 a year')).toBeTruthy();
    expect(screen.queryByText(REMINDER)).toBeNull();
  });

  it('mentions no trial when there is none', async () => {
    await paywall();
    expect(screen.queryByText(/free, then/)).toBeNull();
    expect(screen.getByText('Continue')).toBeTruthy();
    expect(screen.queryByText(REMINDER)).toBeNull();
  });
});
