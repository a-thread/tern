import type { crash as en } from '../en/crash';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const crash: Messages<typeof en> = {
  crash: {
    somethingWentWrong: 'Something went wrong',
    ternRanIntoAn:
      'Tern ran into an error. Anything you had already saved is still there. Sending the details helps get it fixed.',
    tryAgain: 'Try again',
    sendDetails: 'Send details',
  },
};
