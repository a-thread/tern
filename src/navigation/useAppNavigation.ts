import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type {
  RootStackParamList,
  SettingsStackParamList,
  WelcomeStackParamList,
} from './types';
import type { TrendsStackParamList } from '../trends/navigation';
import type { TernaryStackParamList } from '../journey/ternary/navigation';

export const useRootNavigation = () =>
  useNavigation<NativeStackNavigationProp<RootStackParamList>>();

export const useWelcomeNavigation = () =>
  useNavigation<NativeStackNavigationProp<WelcomeStackParamList>>();

export const useTrendsNavigation = () =>
  useNavigation<NativeStackNavigationProp<TrendsStackParamList>>();

export const useTernaryNavigation = () =>
  useNavigation<NativeStackNavigationProp<TernaryStackParamList>>();

export const useSettingsNavigation = () =>
  useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
