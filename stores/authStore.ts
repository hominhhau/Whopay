import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface User {
    _id: string;
  phone: string;
  userCode: string;
  email: string;
  fullName: string;
  address: string;
  birthDate: string;
  gender: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  rememberLogin: boolean;
  savedPhone: string | null;
  savedPassword: string | null;
  isInitialized: boolean;
  
  // Actions
  setAuth: (token: string, user: User) => void;
  setRememberLogin: (remember: boolean, phone?: string, password?: string) => void;
  logout: () => void;
  clearAuth: () => void;
  clearAllAuthData: () => Promise<void>;
  checkStoredAuth: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      rememberLogin: false,
      savedPhone: null,
      savedPassword: null,
      isInitialized: false,

      setAuth: (token: string, user: User) => {
        set({
          token,
          user,
          isAuthenticated: true,
        });
      },

      setRememberLogin: (remember: boolean, phone?: string, password?: string) => {
        set({
          rememberLogin: remember,
          savedPhone: remember && phone ? phone : null,
          savedPassword: remember && password ? password : null,
        });
      },

      logout: () => {
        const { rememberLogin, savedPhone, savedPassword } = get();
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          // Giữ lại rememberLogin, savedPhone và savedPassword nếu user đã chọn ghi nhớ
          rememberLogin,
          savedPhone,
          savedPassword,
        });
      },

      clearAuth: () => {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          rememberLogin: false,
          savedPhone: null,
          savedPassword: null,
        });
      },

      // Xóa hoàn toàn thông tin user khỏi AsyncStorage
      clearAllAuthData: async () => {
        try {
          // Xóa tất cả auth data khỏi AsyncStorage
          await AsyncStorage.removeItem('auth-storage');
          await AsyncStorage.removeItem('token'); // Xóa token cũ nếu có
          
          // Reset state về trạng thái ban đầu
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            rememberLogin: false,
            savedPhone: null,
            savedPassword: null,
            isInitialized: false,
          });
          
          console.log('Đã xóa hoàn toàn thông tin user khỏi AsyncStorage');
        } catch (error) {
          console.error('Lỗi khi xóa auth data:', error);
        }
      },

      checkStoredAuth: async () => {
        try {
          const state = get();
          // Nếu đã có token và user thì đã đăng nhập
          if (state.token && state.user && state.isAuthenticated) {
            console.log('User đã đăng nhập từ AsyncStorage');
            return;
          }
          
          // Nếu không có rememberLogin thì không cần check
          if (!state.rememberLogin) {
            set({ isInitialized: true });
            return;
          }

          // Kiểm tra xem có data trong AsyncStorage không
          const storedData = await AsyncStorage.getItem('auth-storage');
          if (storedData) {
            const parsedData = JSON.parse(storedData);
            if (parsedData.state?.token && parsedData.state?.user && parsedData.state?.isAuthenticated) {
              console.log('Tự động đăng nhập từ AsyncStorage');
              // Không cần set lại vì Zustand persist đã tự động restore
            }
          }
        } catch (error) {
          console.error('Lỗi khi kiểm tra stored auth:', error);
        } finally {
          set({ isInitialized: true });
        }
      },

      initializeAuth: async () => {
        const { checkStoredAuth } = get();
        await checkStoredAuth();
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);