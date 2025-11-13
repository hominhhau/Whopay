// Simple event emitter để trigger reload notifications
type NotificationEventListener = () => void;

class NotificationEventEmitter {
  private listeners: NotificationEventListener[] = [];

  // Subscribe to notification events
  subscribe(listener: NotificationEventListener) {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Emit event to all listeners
  emit() {
    this.listeners.forEach(listener => listener());
  }
}

export const notificationEventEmitter = new NotificationEventEmitter();

