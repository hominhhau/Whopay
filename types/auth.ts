export interface LoginResponse {
  success: boolean;
  user?: any;
  token?: string;
  message?: string;
}

export interface RegisterResponse {
  success: boolean;
  user?: any;
  token?: string;  // Backend cũng trả về token khi register thành công
  message?: string;
}