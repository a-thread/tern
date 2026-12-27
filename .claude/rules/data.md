---
paths:
  - 'src/domain/**/*.{ts,tsx}'
  - 'src/shared/backend/**/*.ts'
  - 'src/shared/hooks/use{Loader,Persist,SyncedList}*'
  - 'src/{BackendContext,accountMoves}*'
---

# Data and state

- **Repositories**: `ok(query)` for writes and `rows<T>(query)` for selects (`@shared/backend/query`).
- **Contexts** load with `useLoader`, save with `usePersist`, or use `useSyncedList` for an
  optimistic list. Create them with `createRequiredContext`; one that is deliberately optional
  (null outside its provider, like `tabAnchors`) uses `createContext` and says why.
- **Health data**: steps and workouts come from the phone's health app through `createHealthStepsRepository`
  / `createHealthWorkouts` (Apple Health on iPhone, Health Connect on Android); adapters take a small
  interface (`HealthKitApi`) so they test without the native library.
- **A failed load is not an empty one**: when you add or change a load, give the screen a way to tell
  them apart and offer a retry, and test the failure.

## Storage and sync

- `localSchema.ts` is append-only: phones that ran a step won't run it again, so add a new one.
- A new data table is listed in `dataTables.ts`, which export, restore, delete and sync all read.
- Never drop a change that didn't reach the account without recording it. Whatever is left unsent has
  to count in `pending()`, because logging out clears the phone when nothing is waiting.
