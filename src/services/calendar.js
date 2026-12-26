import { PermissionsAndroid, Platform } from "react-native";
import { getCalendar, getNotifications } from "../lib/runtime.cjs";
import { timeZone } from "../data/settings.js";
import { useAppStore } from "../store/useAppStore.js";

const channelId = "festival-reminders";
const pending = new Map();

async function writableCalendar() {
  const Calendar = getCalendar();
  if (Platform.OS === "ios") {
    const permission = await Calendar.requestCalendarPermissions(true);
    if (!permission.granted) throw new Error("Calendar access denied.");
    return Calendar.getDefaultCalendarSync();
  }

  const { READ_CALENDAR, WRITE_CALENDAR } = PermissionsAndroid.PERMISSIONS;
  const permissions = await PermissionsAndroid.requestMultiple([READ_CALENDAR, WRITE_CALENDAR]);
  if (permissions[READ_CALENDAR] !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new Error("Calendar read access is needed to find a writable calendar.");
  }
  if (permissions[WRITE_CALENDAR] !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new Error("Calendar write access is needed to add events.");
  }
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const writable = calendars.filter((item) => item.allowsModifications && item.isVisible !== false);
  const target = writable.find((item) => item.isPrimary) ?? writable[0];
  if (!target) throw new Error("No writable calendar is available on this device.");
  return target;
}

async function scheduleReminder(event) {
  const date = new Date(event.startAt - 30 * 60_000);
  if (date.getTime() <= Date.now()) return { reminder: "too-late" };

  const Notifications = getNotifications();
  if (!Notifications) return { reminder: "failed" };
  const trigger = { type: Notifications.SchedulableTriggerInputTypes.DATE, date };
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(channelId, {
      name: "Festival reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    trigger.channelId = channelId;
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) return { reminder: "denied" };
  if (date.getTime() <= Date.now()) return { reminder: "too-late" };

  const notificationId = await Notifications.scheduleNotificationAsync({
    identifier: "blitz-27-" + event.id,
    content: {
      title: event.title + (event.confirmed === false ? " · Tentative start in 30 minutes" : " starts in 30 minutes"),
      body: event.venueName + " · MNIT Jaipur",
      data: { eventId: event.id, url: "blitzschlag://events/" + event.id },
    },
    trigger,
  });
  return { reminder: "scheduled", notificationId };
}

async function save(event) {
  const { calendar, setCalendarEntry } = useAppStore.getState();
  let entry = calendar[event.id];
  if (entry?.reminder === "scheduled" || entry?.reminder === "too-late") return entry;

  if (!entry) {
    if (!(event.startAt < event.endAt && event.endAt > Date.now())) {
      throw new Error("This event has ended or has invalid dates.");
    }
    const target = await writableCalendar();
    const created = await target.createEvent({
      title: event.title + " · Blitzschlag '27" + (event.confirmed === false ? " (tentative)" : ""),
      location: event.venueName + ", MNIT Jaipur",
      notes: "blitzschlag://events/" + event.id,
      startDate: new Date(event.startAt),
      endDate: new Date(event.endAt),
      timeZone,
    });
    entry = { calendarEventId: created.id ?? null, reminder: "pending" };
    setCalendarEntry(event.id, entry);
  }

  let result;
  try {
    result = await scheduleReminder(event);
  } catch {
    result = { reminder: "failed" };
  }
  const saved = { ...entry, ...result };
  setCalendarEntry(event.id, saved);
  return saved;
}

/** Accepts a joined festival event. Calendar errors reject. Reminder failures can be retried separately. */
export function addToCalendar(event) {
  if (!pending.has(event.id)) {
    pending.set(event.id, save(event).finally(() => pending.delete(event.id)));
  }
  return pending.get(event.id);
}
