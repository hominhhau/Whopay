// Navigation helper để navigate từ bất kỳ đâu (không cần React component)
class NavigationHelper {
  private static instance: NavigationHelper;
  private navigationCallback: ((path: string) => void) | null = null;

  static getInstance(): NavigationHelper {
    if (!NavigationHelper.instance) {
      NavigationHelper.instance = new NavigationHelper();
    }
    return NavigationHelper.instance;
  }

  // Set navigation callback từ app level
  setNavigationCallback(callback: (path: string) => void) {
    this.navigationCallback = callback;
  }

  // Navigate đến một path
  navigate(path: string) {
    if (this.navigationCallback) {
      this.navigationCallback(path);
    } else {
      console.warn('Navigation callback not set. Cannot navigate to:', path);
    }
  }

  // Navigate và replace (không thể back)
  replace(path: string) {
    if (this.navigationCallback) {
      this.navigationCallback(path);
    } else {
      console.warn('Navigation callback not set. Cannot navigate to:', path);
    }
  }
}

export const navigationHelper = NavigationHelper.getInstance();

