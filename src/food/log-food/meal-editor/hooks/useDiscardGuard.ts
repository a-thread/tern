import { useRef } from 'react';
import {
  usePreventRemove,
  type NavigationProp,
} from '@react-navigation/native';

import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { isDraftDirty } from '@/domain/saved-meals/models/mealDraft';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';
import type { LogFoodStackParamList } from '../../navigation';

/** Asks before any way out of the editor (button, system back, swipe) loses changes. */
export function useDiscardGuard(
  navigation: NavigationProp<LogFoodStackParamList>,
) {
  const { draft, discardDraft } = useSavedMeals();
  // A ref, because Save leaves before the next render can turn the guard off.
  const saved = useRef(false);

  usePreventRemove(!!draft && isDraftDirty(draft), ({ data }) => {
    if (saved.current) return navigation.dispatch(data.action);
    confirm({
      title: t('food.mealEditor.discardChanges'),
      message:
        draft?.id === null
          ? t('food.mealEditor.thisMealHasNot')
          : t('food.mealEditor.yourChangesToThis'),
      action: t('food.mealEditor.discard'),
      cancel: t('food.mealEditor.keepEditing'),
      onConfirm: () => {
        discardDraft();
        navigation.dispatch(data.action);
      },
    });
  });

  return {
    leaveSaved: () => {
      saved.current = true;
      navigation.goBack();
    },
  };
}
