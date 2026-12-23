import { authenticate, VALID_EMAIL, VALID_PASSWORD } from '../logic';

describe('authenticate', () => {
  it('accepts the valid credentials', () => {
    expect(authenticate(VALID_EMAIL, VALID_PASSWORD)).toBe(true);
  });

  it('ignores surrounding whitespace in the email', () => {
    expect(authenticate(`  ${VALID_EMAIL} `, VALID_PASSWORD)).toBe(true);
  });

  it.each([
    ['wrong password', VALID_EMAIL, 'wrong'],
    ['password with different case', VALID_EMAIL, VALID_PASSWORD.toLowerCase()],
    ['unknown email', 'someone@example.com', VALID_PASSWORD],
    ['empty fields', '', ''],
    ['whitespace in the password', VALID_EMAIL, ` ${VALID_PASSWORD}`],
  ])('rejects %s', (_label, email, password) => {
    expect(authenticate(email, password)).toBe(false);
  });
});