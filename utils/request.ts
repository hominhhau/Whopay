import { useAuthStore } from '@/stores/authStore'
import axios, { AxiosRequestConfig } from 'axios'
import { Alert } from 'react-native'
import { navigationHelper } from './navigationHelper'

// const baseUrl: string = 'http://172.20.10.2:8080'
//  const baseUrl: string = 'http://172.16.0.113:8080'
// const baseUrl: string = 'http://10.0.2.2:8080' // Android Emulator
// const baseUrl: string = 'http://localhost:8080' // iOS Simulator  
const baseUrl: string = 'https://api.whokiot.io.vn/'

// Flag để tránh hiển thị nhiều alert cùng lúc
let isHandling401 = false

// Helper function để handle 401 và logout
const handleTokenExpired = async () => {
  if (isHandling401) return;
  
  isHandling401 = true;
  
  try {
    const { clearAllAuthData } = useAuthStore.getState();
    await clearAllAuthData();
    
    // Trigger navigation bằng cách dispatch một event hoặc sử dụng deep link
    // App sẽ tự động redirect vì isAuthenticated đã thay đổi
    console.log('Token expired - cleared auth data, app will redirect automatically');
  } catch (err) {
    console.error('Error handling token expiration:', err);
  } finally {
    // Reset flag sau 2 giây để cho phép xử lý lại nếu cần
    setTimeout(() => {
      isHandling401 = false;
    }, 2000);
  }
}

export const fetchClient = async (options: AxiosRequestConfig) => {
  try {
    const isFormData = typeof FormData !== 'undefined' && options?.data instanceof FormData
    const token = useAuthStore.getState().token
    
    console.log('fetchClient - token:', token ? 'exists' : 'missing');
    console.log('fetchClient - url:', options.url);
    console.log('fetchClient - method:', options.method);
    
    const finalHeaders = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}), // Đặt Authorization ở cuối để không bị override
    };
    
    // Loại bỏ headers từ options để tránh conflict
    const { headers: _, ...otherOptions } = options;
    
    const axiosConfig = {
      baseURL: baseUrl,
      headers: finalHeaders,
      timeout: 120000, // Tăng timeout lên 120s (2 phút) cho AI analysis
      ...otherOptions,
    };
    
    console.log('fetchClient - final axios config:', axiosConfig);
    
    const response = await axios(axiosConfig)
    
    console.log('fetchClient - response status:', response.status);
    
    // Nếu responseType là blob, trả về response.data trực tiếp
    if (options.responseType === 'blob') {
      return response.data;
    }
    
    return response.data
  } catch (error: any) {
    console.error('fetchClient - error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    // Xử lý 401 Unauthorized - Token expired hoặc invalid
    // CHỈ xử lý khi KHÔNG phải là login endpoint (để tránh xử lý sai khi đăng nhập sai)
    if (error.response?.status === 401) {
      // Lấy URL đầy đủ từ error config (bao gồm cả baseURL và path)
      const fullUrl = error.config?.url || error.config?.baseURL + error.config?.url || options.url || '';
      const requestPath = error.config?.url || options.url || '';
      
      // Kiểm tra xem có phải là login endpoint không
      // Login endpoint: /auth/app-user/login
      const isLoginEndpoint = fullUrl.includes('/auth/app-user/login') || 
                              fullUrl.includes('/app-user/login') ||
                              requestPath.includes('/auth/app-user/login') ||
                              requestPath.includes('/app-user/login') ||
                              (requestPath === 'login' && fullUrl.includes('/auth/app-user'));
      
      // Nếu là login endpoint, chỉ throw error bình thường (không xử lý như token expired)
      if (isLoginEndpoint) {
        const errorMessage = error.response?.data?.message || 'Thông tin đăng nhập không đúng';
        throw new Error(errorMessage);
      }
      
      // Nếu không phải login endpoint, xử lý như token expired
      const errorMessage = error.response?.data?.message || 'Token đã hết hạn hoặc không hợp lệ';
      
      // Xử lý token expired - clear auth và hiển thị alert
      handleTokenExpired().then(() => {
        // Hiển thị alert sau khi đã clear data
        Alert.alert(
          'Phiên đăng nhập đã hết hạn',
          'Vui lòng đăng nhập lại để tiếp tục sử dụng.',
          [
            {
              text: 'Đăng nhập lại',
              onPress: () => {
                // Navigate về welcome page (sử dụng path đúng theo expo-router)
                // Delay nhỏ để đảm bảo state đã được clear
                setTimeout(() => {
                  navigationHelper.replace('/welcome');
                  console.log('Redirecting to welcome page');
                }, 100);
              },
            },
          ],
          { cancelable: false }
        );
      });
      
      // Throw error với message rõ ràng
      throw new Error(errorMessage);
    }
    
    throw new Error(error.response?.data?.message || error.message || 'Request failed')
  }
}