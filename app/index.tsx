import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { isAuthenticated, rememberLogin, isInitialized, initializeAuth } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        // Khởi tạo auth store và kiểm tra auto-login
        await initializeAuth();
        
        console.log('Auth check completed:', {
          isAuthenticated,
          rememberLogin,
          isInitialized
        });
        
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setIsChecking(false);
      }
    };

    checkAuthAndRedirect();
  }, []);

  // Hiển thị loading khi đang check auth
  if (isChecking || !isInitialized) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: '#fff'
      }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // Nếu đã đăng nhập và có remember login, chuyển đến tabs
  if (isAuthenticated && rememberLogin) {
    console.log('Auto-login successful, redirecting to tabs');
    return <Redirect href="/(tabs)" />;
  }

  // Nếu chưa đăng nhập hoặc không có remember login, chuyển đến welcome
  console.log('No auto-login, redirecting to welcome');
  return <Redirect href="/welcome" />;
}


