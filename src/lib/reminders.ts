'use client';

/**
 * تذكير يومي بأفضل ما يتيحه المتصفح:
 * - Notification Triggers إن كانت مدعومة (تجريبية في بعض المتصفحات).
 * - وإلا ملف تقويم ICS متكرر يعمل حتى مع إغلاق التطبيق.
 * لا يوجد خادم إشعارات، لذا لا يمكن ضمان الإشعار في كل المتصفحات.
 */
import { downloadBlob } from './certificate';

const REMINDER_TITLE = 'حان وقت مراجعة التجويد';
const REMINDER_BODY = 'خصص دقائق لمراجعة درس أو اختبار قصير. الاستمرار القليل خير من الانقطاع.';
const SCHEDULE_DAYS = 7;

interface TimestampTriggerInstance {
  readonly timestamp?: number;
}

type TriggerConstructor = new (timestamp: number) => TimestampTriggerInstance;

interface TriggerNotificationOptions extends NotificationOptions {
  showTrigger?: TimestampTriggerInstance;
}

interface TriggerRegistration extends ServiceWorkerRegistration {
  showNotification(title: string, options?: TriggerNotificationOptions): Promise<void>;
}

export function supportsScheduledNotifications(): boolean {
  if (typeof window === 'undefined') return false;
  return 'TimestampTrigger' in window && 'serviceWorker' in navigator && 'Notification' in window;
}

function nextOccurrence(time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setSeconds(0, 0);
  date.setHours(Number.isFinite(hours) ? hours : 20, Number.isFinite(minutes) ? minutes : 0, 0, 0);
  if (date.getTime() <= Date.now()) date.setDate(date.getDate() + 1);
  return date;
}

/** يجدول إشعارات لأيام قادمة إن دعم المتصفح Notification Triggers. */
export async function scheduleDailyReminder(
  time: string,
): Promise<'scheduled' | 'unsupported' | 'denied'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission !== 'granted') return 'denied';
  if (!supportsScheduledNotifications()) return 'unsupported';

  const Trigger = (window as unknown as { TimestampTrigger?: TriggerConstructor }).TimestampTrigger;
  if (!Trigger) return 'unsupported';

  try {
    const registration = (await navigator.serviceWorker.ready) as TriggerRegistration;
    const first = nextOccurrence(time);
    for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
      const when = new Date(first);
      when.setDate(when.getDate() + offset);
      await registration.showNotification(REMINDER_TITLE, {
        body: REMINDER_BODY,
        tag: `tagweed-reminder-${offset}`,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png',
        showTrigger: new Trigger(when.getTime()),
      });
    }
    return 'scheduled';
  } catch {
    return 'unsupported';
  }
}

/** يلغي الإشعارات المجدولة التي أنشأها التطبيق إن أمكن. */
export async function cancelScheduledReminders(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = (await navigator.serviceWorker.getRegistration()) as TriggerRegistration | undefined;
    if (!registration) return;
    for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
      const notifications = await registration.getNotifications({ tag: `tagweed-reminder-${offset}` });
      notifications.forEach((notification) => notification.close());
    }
  } catch {
    // بعض المتصفحات لا تسمح بالاستعلام عن الإشعارات المجدولة؛ نتجاهل بهدوء.
  }
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function floatingStamp(date: Date, time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(
    Number.isFinite(hours) ? hours : 20,
  )}${pad(Number.isFinite(minutes) ? minutes : 0)}00`;
}

/** يبني ملف تقويم يومي متكررًا يعمل دون اتصال ودون خادم. */
export function buildReminderIcs(time: string): string {
  const start = nextOccurrence(time);
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const uid = `tagweed-reminder-${time.replace(':', '')}@tagweed.app`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tagweed//Daily Reminder//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${floatingStamp(start, time)}`,
    `DTEND:${floatingStamp(end, `${pad(end.getHours())}:${pad(end.getMinutes())}`)}`,
    `SUMMARY:${REMINDER_TITLE}`,
    `DESCRIPTION:${REMINDER_BODY}`,
    'RRULE:FREQ=DAILY',
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${REMINDER_TITLE}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** ينزّل ملف ICS يضيفه المستخدم إلى تقويم جهازه. */
export function downloadReminderIcs(time: string): void {
  const blob = new Blob([buildReminderIcs(time)], { type: 'text/calendar;charset=utf-8' });
  downloadBlob(blob, 'tagweed-reminder.ics');
}
