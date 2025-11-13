export type FieldErrors = {
  emailOrPhone?: string | null;
  password?: string | null;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isPhoneNumber(value: string): boolean {
  const digitsOnly = value.replace(/\D/g, "");
  return digitsOnly.length >= 9 && digitsOnly.length <= 11;
}

export function validateIdentifier(identifier: string): string | null {
  const trimmed = (identifier || "").trim();
  if (!trimmed) return "Vui lòng nhập email hoặc số điện thoại";
  if (trimmed.includes("@")) {
    if (!EMAIL_REGEX.test(trimmed)) return "Email không hợp lệ";
  } else if (!isPhoneNumber(trimmed)) {
    return "Số điện thoại không hợp lệ";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  const pwd = password || "";
  if (!pwd) return "Vui lòng nhập mật khẩu";
  if (/\s/.test(pwd)) return "Mật khẩu không được chứa khoảng trắng";
  if (pwd.length < 8) return "Mật khẩu tối thiểu 8 ký tự";
  return null;
}

export function validateLogin(identifier: string, password: string): {
  isValid: boolean;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {
    emailOrPhone: validateIdentifier(identifier),
    password: validatePassword(password),
  };
  return { isValid: !errors.emailOrPhone && !errors.password, errors };
}

export function validateForgot(email: string): { isValid: boolean; error: string | null } {
  const trimmed = (email || "").trim();
  if (!trimmed) return { isValid: false, error: "Vui lòng nhập email" };
  if (!EMAIL_REGEX.test(trimmed)) return { isValid: false, error: "Email không hợp lệ" };
  return { isValid: true, error: null };
}


