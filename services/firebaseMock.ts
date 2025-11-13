// Mock Firebase service for Expo Go development
import { Platform } from 'react-native';

// Mock Firebase Auth
export const mockFirebaseAuth = {
  signInWithPhoneNumber: async (phoneNumber: string) => {
    console.log('Mock Firebase: signInWithPhoneNumber called with:', phoneNumber);
    return {
      verificationId: 'mock-verification-id-' + Date.now(),
    };
  },
  signInWithCredential: async (credential: any) => {
    console.log('Mock Firebase: signInWithCredential called');
    return {
      user: {
        getIdToken: async () => {
          console.log('Mock Firebase: getIdToken called');
          return 'mock-id-token-' + Date.now();
        },
        toJSON: () => ({
          uid: 'mock-user-id',
          phoneNumber: '+84901234567',
        }),
      },
    };
  },
  PhoneAuthProvider: {
    credential: (verificationId: string, code: string) => {
      console.log('Mock Firebase: PhoneAuthProvider.credential called');
      return {
        verificationId,
        code,
      };
    },
  },
};

// Always use mock for Expo Go compatibility
export const firebaseAuth = mockFirebaseAuth;
