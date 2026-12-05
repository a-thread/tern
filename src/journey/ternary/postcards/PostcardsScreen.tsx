import React, { useState } from 'react';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { useWaypoints } from '@/domain/waypoints/WaypointsContext';
import { sendableStops } from '@/domain/ternary/models/postcards';
import { TernaryPage } from '../components/TernaryPage/TernaryPage';
import { PostcardCard } from './components/PostcardCard/PostcardCard';
import { t } from '@shared/i18n/i18n';

/**
 * Postcards: from any stop your own tern has reached on this migration, you can choose to
 * send the ternary a card of the place, once per stop per lap. It never shows a date reached,
 * a total or how long the trip took, so "where's everyone?" is a moment someone chose to
 * share, never a scoreboard.
 */
export default function PostcardsScreen() {
  const { ternary, sendPostcard } = useTernary();
  const { waypoints, events } = useWaypoints();
  const toast = useToast();
  const [sending, setSending] = useState<string | null>(null);
  if (!ternary)
    return (
      <TernaryPage title={t('journey.postcards.postcards')}>{null}</TernaryPage>
    );

  const sendable = sendableStops(waypoints, events, ternary.postcards);

  const send = async (stopId: string, name: string) => {
    if (sending) return;
    setSending(stopId);
    try {
      await sendPostcard(stopId);
      toast.show(t('journey.postcards.yourPostcardFromIs', { name }));
    } catch (e) {
      console.warn('Could not send a postcard', e);
      toast.show(t('journey.postcards.couldntSendThatJust'));
    } finally {
      setSending(null);
    }
  };

  return (
    <TernaryPage title={t('journey.postcards.postcards')}>
      {sendable.length ? (
        <>
          <GroupLabel>{t('journey.postcards.sendOneFromYour')}</GroupLabel>
          <Group>
            {sendable.map((stop) => (
              <Row
                key={stop.id}
                title={stop.name}
                sub={
                  sending === stop.id
                    ? t('journey.postcards.sending')
                    : t('journey.postcards.sendAPostcardFrom')
                }
                chevron
                onPress={() => send(stop.id, stop.name)}
              />
            ))}
          </Group>
          <FootNote>{t('journey.postcards.stopsYourOwnTern')}</FootNote>
        </>
      ) : null}

      <GroupLabel>{t('journey.postcards.received')}</GroupLabel>
      {ternary.postcards.length ? (
        ternary.postcards.map((p, i) => (
          <PostcardCard key={p.id} card={p} index={i} />
        ))
      ) : (
        <FootNote>{t('journey.postcards.noPostcardsYetWhen')}</FootNote>
      )}
    </TernaryPage>
  );
}
