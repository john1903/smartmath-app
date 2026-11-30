import Constants from 'expo-constants';

export const BASE_URL: string = Constants.expoConfig?.extra?.API_URL as string;

export const COGNITO_USER_POOL_ID: string = Constants.expoConfig?.extra
  ?.COGNITO_USER_POOL_ID as string;
export const COGNITO_USER_POOL_CLIENT_ID: string = Constants.expoConfig?.extra
  ?.COGNITO_USER_POOL_CLIENT_ID as string;
