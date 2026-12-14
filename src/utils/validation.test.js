import { describe, it, expect } from 'vitest';
import { validateEmail } from './validation';

describe('validateEmail', () => {
  it('accepts valid university and gmail addresses', () => {
    expect(validateEmail('arjun.student@hiresphere.edu')).toEqual({ isValid: true, error: '' });
    expect(validateEmail('  jane.doe@gmail.com  ')).toEqual({ isValid: true, error: '' });
  });

  it('rejects empty or whitespace-only input', () => {
    const res = validateEmail('   ');
    expect(res.isValid).toBe(false);
    expect(res.error).toMatch(/enter your email/i);
  });

  it('rejects malformed email strings', () => {
    const res = validateEmail('not-an-email');
    expect(res.isValid).toBe(false);
    expect(res.error).toMatch(/valid email address/i);
  });

  it('blocks generic @mail.com domain', () => {
    const res = validateEmail('user@mail.com');
    expect(res.isValid).toBe(false);
    expect(res.error).toMatch(/@mail\.com/i);
  });

  it('blocks common gmail typo domains', () => {
    for (const domain of ['gamil.com', 'gmial.com', 'gmail.co']) {
      const res = validateEmail(`student@${domain}`);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain(domain);
    }
  });
});
