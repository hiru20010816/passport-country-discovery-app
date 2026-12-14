import { loginSchema, profileSchema, registerSchema } from '../utils/validation';

describe('form validation', () => {
  it('accepts valid login details', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true);
  });
  it('rejects an invalid email and a short password at registration', () => {
    expect(registerSchema.safeParse({ name: 'A User', username: 'auser', email: 'not-an-email', password: '123' }).success).toBe(false);
  });
  it('requires a first name and valid email when editing a profile', () => {
    expect(profileSchema.safeParse({ firstName: 'Evelyn', lastName: '', email: 'evelyn@example.com' }).success).toBe(true);
    expect(profileSchema.safeParse({ firstName: ' ', lastName: '', email: 'invalid' }).success).toBe(false);
  });
});
