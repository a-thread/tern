import { Platform } from 'react-native';
import {
  createHealthConnectWorkouts,
  type WorkoutsSource,
} from './movement.healthconnect';
import { createHealthKitWorkouts } from './movement.healthkit';

export function createHealthWorkouts(): WorkoutsSource | null {
  return Platform.OS === 'ios'
    ? createHealthKitWorkouts()
    : createHealthConnectWorkouts();
}
