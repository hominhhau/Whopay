import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { useEffect } from "react";

import { useColorScheme } from "@/hooks/useColorScheme";
import { navigationHelper } from "@/utils/navigationHelper";
import pushNotificationService from "@/services/pushNotificationService";
import { useAuthStore } from "@/stores/authStore";
import { appUserService } from "@/services/appUser";
import { notificationEventEmitter } from "@/utils/notificationEventEmitter";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  // Setup navigation helper để có thể navigate từ bất kỳ đâu
  useEffect(() => {
    navigationHelper.setNavigationCallback((path: string) => {
      router.replace(path as any);
    });
  }, [router]);

  // Setup push notifications và gửi token lên backend
  useEffect(() => {
    let isMounted = true;

    // Hàm gửi token lên backend
    const sendTokenToBackend = async (token: string) => {
      if (!isAuthenticated || !user?._id) {
        return;
      }

      try {
        console.log('📤 Đang gửi push token lên backend...');
        const result = await appUserService.updatePushToken(token);
        if (result.success) {
          console.log('✅ Đã lưu push token lên backend thành công');
        } else {
          console.warn('⚠️ Không thể lưu push token lên backend:', result.message);
        }
      } catch (error: any) {
        console.error('❌ Lỗi khi lưu push token lên backend:', error.message);
        // Không block app nếu không thể lưu token
      }
    };

    // Đăng ký nhận push notifications
    pushNotificationService.registerForPushNotificationsAsync().then(async (tokenData) => {
      if (!isMounted) return;

      if (tokenData) {
        console.log('========================================');
        console.log('🔔 PUSH NOTIFICATION TOKEN:');
        console.log(tokenData.token);
        console.log('========================================');
        
        // Nếu user đã đăng nhập, gửi token lên backend ngay
        if (isAuthenticated && user?._id) {
          await sendTokenToBackend(tokenData.token);
        } else {
          console.log('📋 User chưa đăng nhập - Token sẽ được lưu khi đăng nhập');
          console.log('📋 Copy token này để test với Postman');
        }
        console.log('========================================');
      } else {
        console.warn('⚠️ Không thể lấy push notification token');
        console.warn('Đảm bảo bạn đang test trên thiết bị thật và đã cấp quyền notification');
      }
    });

    return () => {
      isMounted = false;
    };
  }, []); // Chỉ chạy một lần khi mount

  // Gửi token lên backend khi user đăng nhập (nếu token đã có)
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      // Lấy token đã lưu và gửi lên backend
      pushNotificationService.getStoredToken().then(async (storedToken) => {
        if (storedToken) {
          try {
            console.log('📤 Đang gửi push token lên backend (sau khi đăng nhập)...');
            const result = await appUserService.updatePushToken(storedToken);
            if (result.success) {
              console.log('✅ Đã lưu push token lên backend thành công');
            }
          } catch (error: any) {
            console.error('❌ Lỗi khi lưu push token lên backend:', error.message);
          }
        }
      });
    }
  }, [isAuthenticated, user?._id]); // Chạy lại khi user đăng nhập

  // Setup listeners cho notifications
  useEffect(() => {
    // Setup listeners cho notifications
    pushNotificationService.setupNotificationListeners(
      // Khi nhận được notification (app đang mở)
      (notification) => {
        console.log('📬 Notification received while app is open:', notification);
        const data = notification.request.content.data;
        const title = notification.request.content.title;
        const body = notification.request.content.body;
        
        console.log('Title:', title);
        console.log('Body:', body);
        console.log('Data:', data);
        
        // Trigger reload notifications event
        notificationEventEmitter.emit();
      },
      // Khi user tap vào notification
      (response) => {
        console.log('User tapped notification:', response);
        const data = response.notification.request.content.data;
        const notificationData = response.notification.request.content;
        
        console.log('Notification data:', data);
        console.log('Notification title:', notificationData.title);
        console.log('Notification body:', notificationData.body);
        
        // Điều hướng dựa trên data trong notification
        if (data?.type === 'invoice' && data?.orderId) {
          // Điều hướng đến trang chi tiết hóa đơn
          router.push({
            pathname: '/detailinvoice/detailinvoice',
            params: { orderId: String(data.orderId) },
          });
        } else if (data?.type === 'promotion' && data?.promotionId) {
          // Điều hướng đến trang chi tiết khuyến mãi
          router.push({
            pathname: '/detailpromotion/detailpromotion',
            params: { promotionId: String(data.promotionId) },
          });
        } else {
          // Mặc định điều hướng đến trang thông báo
          router.push('/notifications/notifications');
        }
      }
    );

    // Cleanup listeners khi component unmount
    return () => {
      pushNotificationService.removeNotificationListeners();
    };
  }, [router]);

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack
        initialRouteName="welcome/index"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="welcome/index" options={{ headerShown: false }} />
        <Stack.Screen
          name="auth/login/index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth/register/index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth/verifyotp/index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth/resetpassword/index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth/changepassword/index"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="detailinvoice/detailinvoice"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar 
        style="auto" 
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />
    </ThemeProvider>
  );
}
