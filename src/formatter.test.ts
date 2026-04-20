import { formatNumber } from './formatter';

describe('formatNumber', () => {
  it('formats zero', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('formats integers without decimal', () => {
    expect(formatNumber(1024)).toBe('1024');
  });

  it('formats decimals with trailing zeros stripped', () => {
    expect(formatNumber(0.375)).toBe('0.375');
  });

  it('formats numbers with many decimals', () => {
    const result = formatNumber(1.2345678901234);
    expect(result).not.toContain('0$');
    expect(result).not.toMatch(/\.$/);
  });

  it('formats large numbers (>=1e15) in scientific notation', () => {
    expect(formatNumber(1e15)).toMatch(/e\+15/);
    expect(formatNumber(9e15)).toMatch(/e\+15/);
  });

  it('formats very small numbers (<1e-10) in scientific notation', () => {
    expect(formatNumber(1e-11)).toMatch(/e-11/);
    expect(formatNumber(1e-15)).toMatch(/e-15/);
  });

  it('formats negative numbers', () => {
    expect(formatNumber(-1024)).toBe('-1024');
    expect(formatNumber(-0.375)).toBe('-0.375');
  });

  it('formats numbers just below scientific notation threshold', () => {
    const result = formatNumber(9.999999999e14);
    expect(result).not.toMatch(/e/);
  });

  it('formats numbers just above scientific notation threshold', () => {
    const result = formatNumber(1e-10);
    expect(result).not.toMatch(/e/);
  });
});
