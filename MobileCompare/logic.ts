export const VALID_EMAIL = 'test@example.com';
export const VALID_PASSWORD = 'Password123!';

export function authenticate(email: string, password: string): boolean {
  return email.trim() === VALID_EMAIL && password === VALID_PASSWORD;
}