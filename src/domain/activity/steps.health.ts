import { Platform } from 'react-native';
import { createHealthConnectStepsRepository } from './steps.healthconnect';
import { createHealthKitStepsRepository } from './steps.healthkit';
import type { StepsRepository } from './steps.repository';

export function createHealthStepsRepository(): StepsRepository | null {
  return Platform.OS === 'ios'
    ? createHealthKitStepsRepository()
    : createHealthConnectStepsRepository();
}
