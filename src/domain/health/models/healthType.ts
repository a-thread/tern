import { HealthAccess } from './healthAccess';

export enum HealthType {
  Steps = 'steps',
  Workouts = 'workouts',
  Sleep = 'sleep',
}

export type HealthGrants = Partial<Record<HealthType, HealthAccess>>;

export const grantsOf = (
  types: HealthType[],
  access: (type: HealthType, index: number) => HealthAccess,
): HealthGrants =>
  Object.fromEntries(types.map((type, i) => [type, access(type, i)]));
