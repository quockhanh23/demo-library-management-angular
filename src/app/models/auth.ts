export interface LoginResponse {
  token: string;
  memberId: number;
  name: string;
  role: string;
}

export interface CurrentUser {
  memberId: number;
  name: string;
  role: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
