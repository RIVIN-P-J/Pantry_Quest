export function canUseBrowserNotifications() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestBrowserNotificationPermission() {
  if (!canUseBrowserNotifications()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export const notificationService = {
  canUse: canUseBrowserNotifications,
  requestPermission: requestBrowserNotificationPermission,
  send(title, body) {
    if (!canUseBrowserNotifications()) return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch {
        // Ignore environments that restrict direct Notification construction
      }
    }
  }
};
