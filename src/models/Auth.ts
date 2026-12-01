import { UserModel } from "./User";

// login
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginPayload {
  data: LoginRequest;
  navigation: any;
}

// register user
export interface RegisterUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterUserResponse {
  userId?: string;
  isSignUpComplete: boolean;
}

export interface RegisterUserPayload {
  data: RegisterUserRequest;
  navigation: any;
}

// confirm sign up (email verification code)
export interface ConfirmSignUpRequest {
  email: string;
  confirmationCode: string;
}

export interface ConfirmSignUpResponse {
  isSignUpComplete: boolean;
}

export interface ConfirmSignUpPayload {
  data: ConfirmSignUpRequest;
  navigation: any;
}

export interface ResendSignUpCodePayload {
  email: string;
}

// change password — goes straight through Cognito, not /users/me.
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordPayload {
  data: ChangePasswordRequest;
  navigation?: any;
}

// update user — JSON Merge Patch against /users/me. Email/password are
// Cognito-managed and can't be changed here; pass avatarId: null to clear it.
export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  avatarId?: string | null;
}

export interface UpdateUserPayload {
  data: UpdateUserRequest;
}

export type UpdateUserResponse = UserModel;
