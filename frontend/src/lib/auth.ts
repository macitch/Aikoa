import { apiPost, apiGet } from './api';

export interface UserAuthData {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export async function signUp(
  email: string,
  password: string,
  displayName: string
): Promise<UserAuthData> {
  return apiPost<UserAuthData>('/auth/register', {
    email,
    password,
    displayName,
  });
}

export async function signIn(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string }> {
  const data = await apiPost<{ access_token: string; token_type: string }>('/auth/login', {
    email,
    password,
  });

  localStorage.setItem('access_token', data.access_token);
  return data;
}

export function logout(): void {
  localStorage.removeItem('access_token');
}

export async function getCurrentUser(): Promise<UserAuthData> {
  return apiGet<UserAuthData>('/auth/me');
}
