import type { LoginResponse, RegisterResponse } from "../types/auth";
import createApi from "../utils/apiFactory";

const api = createApi({ basePath: "/auth/app-user" });

export const authService = {
  // Đăng nhập
  login: async (
    identifier: string,
    password: string,
    pushToken?: string
  ): Promise<LoginResponse> => {
    const res = await api.post({
      path: "login",
      data: { 
        identifier, 
        password,
        ...(pushToken && { pushToken }) // Chỉ gửi pushToken nếu có
      },
    });
    return res as unknown as LoginResponse;
  },
  changeAppUserPassword: async (oldPassword: string, newPassword: string): Promise<any> => {
    const res = await api.post({
      path: "changePassword",
      data: { oldPassword, newPassword },
    });
    return res;
  },
  // Quên mật khẩu qua Email: yêu cầu OTP
  requestForgotPasswordOtpEmail: async (email: string): Promise<any> => {
    const res = await api.post({
      path: "forgot-password/request-otp-email",
      data: { email },
    });
    return res;
  },
  // Xác thực OTP email và đặt lại mật khẩu
  verifyEmailOtpAndResetPassword: async (email: string, otp: string, newPassword: string): Promise<any> => {
    const res = await api.post({
      path: "forgot-password/verify-otp-email",
      data: { email, otp, newPassword },
    });
    return res;
  },
  //Đăng ký
  register: async (userData: {
    phone: string;
    password: string;
    email: string;
    fullName: string;
    // birthDate: string;
  }): Promise<RegisterResponse> => {
    const res = await api.post({
      path: "register",
      data: userData,
    });
    return res as unknown as RegisterResponse;
  },
  //Verify OTP idToken
  verifyOTPSuccess: async (idToken: string): Promise<any> => {
    const res = await api.post({
      path: "verify-otp-success",
      data: { idToken },
    });
    return res;
  },
  //Đặt lại mật khẩu
  resetPassword: async (userId: string, newPassword: string): Promise<any> => {
    const res = await api.post({
      path: "reset-password",
      data: { userId, newPassword },
    });
    return res;
  },
};
