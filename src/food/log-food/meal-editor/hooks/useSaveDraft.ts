import { useEffect, useState } from 'react';

import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { validateDraft } from '@/domain/saved-meals/models/mealDraft';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';

/** Saves the draft and leaves, first asking about pasted lines still to check. */
export function useSaveDraft(leave: () => void) {
  const { draft, meals, commitDraft } = useSavedMeals();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  // Foods arrive from search or a pasted recipe, so an error about the old meal is cleared.
  const itemCount = draft?.items.length ?? 0;
  const unreadCount = draft?.unread?.length ?? 0;
  useEffect(() => setError(null), [itemCount, unreadCount]);

  const commit = () => {
    const result = commitDraft();
    if (!result.ok) return setError(result.error);
    toast.show(
      result.created
        ? t('food.mealEditor.saved', { name: result.meal.name })
        : t('food.mealEditor.updated', { name: result.meal.name }),
    );
    leave();
  };

  const save = () => {
    if (!draft) return;
    // A missing name is said first, not after agreeing to leave lines out.
    const problem = validateDraft(draft, meals);
    if (problem) return setError(problem);
    if (!unreadCount) return commit();
    confirm({
      title: t('food.mealEditor.leaveLinesOut', { count: unreadCount }),
      message: t('food.mealEditor.linesStillToCheck'),
      action: t('shared.action.save'),
      cancel: t('food.mealEditor.keepEditing'),
      onConfirm: commit,
    });
  };

  return { save, error, clearError: () => setError(null) };
}
