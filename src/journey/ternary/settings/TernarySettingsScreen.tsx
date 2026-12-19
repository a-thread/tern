import React from 'react';

import {
  FootNote,
  Group,
  GroupLabel,
  Row,
  ToggleRow,
} from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import {
  fishable,
  ReportKind,
  takenLooks,
} from '@/domain/ternary/models/ternary';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { TernaryPage } from '../components/TernaryPage/TernaryPage';
import { LookChoice } from '../components/LookChoice/LookChoice';
import { LeaveRow } from './components/LeaveRow/LeaveRow';
import { useInvite } from '../hooks/useInvite';
import { t } from '@shared/i18n/i18n';

/**
 * The ternary's settings: the bird you fly as, what you share, taking a break without leaving, inviting friends,
 * blocking someone (silently) and leaving. Leaving keeps every waypoint you earned, and the
 * shared bird never moves back.
 */
export default function TernarySettingsScreen() {
  const { ternary, setPrivacy, setLook, block, unblock, report, leave } =
    useTernary();
  const { settings, updateSettings } = useSettings();
  const toast = useToast();
  const root = useRootNavigation();
  const invite = useInvite();
  if (!ternary)
    return (
      <TernaryPage title={t('journey.ternarySettings.ternarySettings')}>
        {null}
      </TernaryPage>
    );

  const privacy = {
    flyPrivately: ternary.flyPrivately,
    shareResting: ternary.shareResting,
  };
  const change = (next: Partial<typeof privacy>) =>
    setPrivacy({ ...privacy, ...next }).catch((e) => {
      console.warn('Could not save ternary privacy', e);
      toast.show(t('journey.ternarySettings.couldntSaveThatJust'));
    });

  const yourLook = ternary.members.find((m) => m.you)?.look ?? 0;
  const chooseLook = (look: number) => {
    if (look === yourLook) return;
    setLook(look)
      .then((changed) => {
        // Taken by someone you can't see here, or chosen at the same moment.
        if (!changed)
          toast.show(t('journey.ternarySettings.aFriendAlreadyFlies'));
      })
      .catch((e) => {
        console.warn('Could not change your bird', e);
        toast.show(t('journey.ternarySettings.couldntChangeYourBird'));
      });
  };

  const reportMember = async (userId: string) => {
    try {
      await report(ReportKind.Member, userId);
      toast.show(t('journey.ternarySettings.thanksItsBeenReported'));
    } catch (e) {
      console.warn('Could not report a member', e);
      toast.show(t('journey.ternarySettings.couldntReportThatJust'));
    }
  };

  const askBlock = (userId: string, name: string) =>
    confirm({
      title: t('journey.ternarySettings.block', { name }),
      message: t('journey.ternarySettings.youllStopSeeingEach', {
        name: ternary.name,
        name2: name,
      }),
      action: t('journey.ternarySettings.block2'),
      also: {
        text: t('journey.ternarySettings.report'),
        onPress: () => reportMember(userId),
      },
      onConfirm: () =>
        block(userId).catch(() =>
          toast.show(t('journey.ternarySettings.couldntBlockJustNow')),
        ),
    });

  const askUnblock = (userId: string, name: string) =>
    confirm({
      title: t('journey.ternarySettings.unblock', { name }),
      message: t('journey.ternarySettings.youllSeeEachOther', {
        name: ternary.name,
      }),
      action: t('journey.ternarySettings.unblock2'),
      destructive: false,
      onConfirm: () =>
        unblock(userId).catch(() =>
          toast.show(t('journey.ternarySettings.couldntUnblockJustNow')),
        ),
    });

  // The server deletes a ternary its last member leaves; someone you blocked still counts.
  const alone = ternary.members.length === 1 && ternary.blocked.length === 0;
  const askLeave = () =>
    confirm({
      title: alone
        ? t('journey.ternarySettings.delete', { name: ternary.name })
        : t('journey.ternarySettings.leave', { name: ternary.name }),
      message: alone
        ? t('journey.ternarySettings.youreTheOnlyOne')
        : t('journey.ternarySettings.youKeepEveryWaypoint'),
      action: alone
        ? t('journey.ternarySettings.leaveAndDelete')
        : t('journey.ternarySettings.leave2'),
      onConfirm: async () => {
        try {
          await leave();
          // Out of the ternary's screens entirely, back to Journey.
          root.navigate('Tabs', { screen: 'Journey' });
        } catch (e) {
          console.warn('Could not leave the ternary', e);
          toast.show(t('journey.ternarySettings.couldntLeaveJustNow'));
        }
      },
    });

  return (
    <TernaryPage title={t('journey.ternarySettings.ternarySettings')}>
      <GroupLabel>{t('journey.ternarySettings.yourBird')}</GroupLabel>
      <LookChoice
        value={yourLook}
        onChange={chooseLook}
        taken={takenLooks(ternary.members)}
      />

      <GroupLabel>{t('journey.ternarySettings.whatYouShare')}</GroupLabel>
      <Group>
        <ToggleRow
          title={t('journey.ternarySettings.shareThatImResting')}
          sub={t('journey.ternarySettings.otherwiseARestDay')}
          on={ternary.shareResting}
          onToggle={(v) => change({ shareResting: v })}
        />
        <ToggleRow
          title={t('journey.ternarySettings.flyPrivately')}
          sub={t('journey.ternarySettings.friendsNeverSeeYou')}
          on={ternary.flyPrivately}
          onToggle={(v) => change({ flyPrivately: v })}
        />
      </Group>
      <FootNote>{t('journey.ternarySettings.nobodyEverSeesWhat')}</FootNote>

      <GroupLabel>{t('journey.ternarySettings.takingABreak')}</GroupLabel>
      <Group>
        <ToggleRow
          title={t('journey.ternarySettings.hideTheTernaryFor')}
          sub={t('journey.ternarySettings.journeyKeepsOneRow')}
          on={settings.hideTernary}
          onToggle={(v) => updateSettings({ hideTernary: v })}
        />
        <ToggleRow
          title={t('journey.ternarySettings.hideFriendsFood')}
          sub={t('journey.ternarySettings.hidesTheRecipesFriends')}
          on={settings.hideFriendsFood}
          onToggle={(v) => updateSettings({ hideFriendsFood: v })}
        />
      </Group>
      <FootNote>{t('journey.ternarySettings.forWhenSeeingWhat')}</FootNote>

      <GroupLabel>{t('journey.ternarySettings.friends')}</GroupLabel>
      <Group>
        <Row
          title={t('journey.ternarySettings.inviteAFriend')}
          sub={t('journey.ternarySettings.code', {
            inviteCode: ternary.inviteCode,
          })}
          chevron
          onPress={invite}
        />
        {fishable(ternary.members).map((m) => (
          <Row
            key={m.userId}
            title={m.name}
            sub={t('journey.ternarySettings.blockOrReport')}
            subLink
            onPress={() => askBlock(m.userId, m.name)}
          />
        ))}
      </Group>
      <FootNote>{t('journey.ternarySettings.blockingIsSilentThey')}</FootNote>

      {ternary.blocked.length ? (
        <>
          <GroupLabel>{t('journey.ternarySettings.blocked')}</GroupLabel>
          <Group>
            {ternary.blocked.map((b) => (
              <Row
                key={b.userId}
                title={b.name}
                sub={t('journey.ternarySettings.unblock2')}
                subLink
                onPress={() => askUnblock(b.userId, b.name)}
              />
            ))}
          </Group>
        </>
      ) : null}

      <LeaveRow name={ternary.name} alone={alone} onPress={askLeave} />
    </TernaryPage>
  );
}
