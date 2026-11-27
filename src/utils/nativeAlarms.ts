import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { QuestItem } from '../types';
import { formatTime12h } from '../data/schedule';

const CHANNEL_ID = 'monarch-alarms-v1';

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

async function ensureAndroidChannel(): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'System Mission Alarms',
      description: 'Wake-up, workout, study, and sleep lock alarms for THE SYSTEM.',
      importance: 5,
      visibility: 1,
      sound: 'system_alarm.mp3',
      vibration: true,
      lights: true,
      lightColor: '#38bdf8',
    });
  } catch {
    // Channel may already exist or fail on older devices
  }
}

export async function requestNativeAlarmPermissions(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') return false;
    }
    try {
      const exact = await LocalNotifications.checkExactNotificationSetting();
      if (exact.exact_alarm !== 'granted') {
        await LocalNotifications.changeExactNotificationSetting();
      }
    } catch {
      // Exact setting helper varies by Android API level
    }
    await ensureAndroidChannel();
    return true;
  } catch {
    return false;
  }
}

export async function syncNativeTaskAlarms(
  quests: QuestItem[],
  disabledAlarms: string[],
  alarmsEnabled: boolean
): Promise<{ scheduledCount: number; isNative: boolean; permitted: boolean }> {
  if (!isNativeAndroid()) {
    return { scheduledCount: 0, isNative: false, permitted: false };
  }

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') {
      return { scheduledCount: 0, isNative: true, permitted: false };
    }

    await ensureAndroidChannel();

    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map((n) => ({ id: n.id })),
      });
    }

    if (!alarmsEnabled) {
      return { scheduledCount: 0, isNative: true, permitted: true };
    }

    const activeQuests = quests.filter(
      (q) => q.alarmEnabled && !disabledAlarms.includes(q.id)
    );

    if (activeQuests.length === 0) {
      return { scheduledCount: 0, isNative: true, permitted: true };
    }

    const notifications = activeQuests.map((q, idx) => {
      const [hStr, mStr] = q.startTime.split(':');
      const hour = Number(hStr) || 0;
      const minute = Number(mStr) || 0;
      return {
        id: 2000 + idx,
        title: `THE SYSTEM • ${formatTime12h(q.startTime)}`,
        body: `${q.title} — ${q.subtitle}`,
        channelId: CHANNEL_ID,
        sound: 'system_alarm.mp3',
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
      };
    });

    await LocalNotifications.schedule({ notifications });
    return { scheduledCount: notifications.length, isNative: true, permitted: true };
  } catch {
    return { scheduledCount: 0, isNative: true, permitted: false };
  }
}

export async function triggerNativeTestAlarm(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  const ok = await requestNativeAlarmPermissions();
  if (!ok) return false;
  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 9999,
          title: 'SYSTEM ALARM ACTIVE',
          body: 'Your Vivo T3 native mission alarms & wake-up schedule are armed.',
          channelId: CHANNEL_ID,
          sound: 'system_alarm.mp3',
          schedule: {
            at: new Date(Date.now() + 2000),
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}
