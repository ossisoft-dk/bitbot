import { describe, it, expect } from 'vitest';
import { convert, parseUnit, findUnit, UNITS, convertDigitalUnits } from './converter';

describe('convert', () => {
  it('converts bits to bytes', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    expect(convert(8, bit, byte)).toBe(1);
  });

  it('converts bytes to bits', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    expect(convert(1, byte, bit)).toBe(8);
  });

  it('converts gibibyte to gigabyte', () => {
    const gib = UNITS.find((u) => u.symbol === 'GiB')!;
    const gb = UNITS.find((u) => u.symbol === 'GB')!;
    expect(convert(1, gib, gb)).toBeCloseTo(1.073741824, 6);
  });

  it('converts kilobit to kibibit', () => {
    const kbit = UNITS.find((u) => u.symbol === 'kbit')!;
    const kib = UNITS.find((u) => u.symbol === 'Kib')!;
    expect(convert(1024, kbit, kib)).toBeCloseTo(1000, 6);
  });

  it('converts same unit to itself (identity)', () => {
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    expect(convert(5, byte, byte)).toBe(5);
  });

  it('converts zero to zero regardless of units', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    expect(convert(0, bit, byte)).toBe(0);
  });

  it('handles negative values', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    expect(convert(-8, bit, byte)).toBe(-1);
  });

  it('converts petabyte to petabit', () => {
    const pb = UNITS.find((u) => u.symbol === 'PB')!;
    const pb2 = UNITS.find((u) => u.symbol === 'Pbit')!;
    expect(convert(1, pb, pb2)).toBe(8);
  });
});

describe('parseUnit', () => {
  it('parses "128kB"', () => {
    const result = parseUnit('128kB');
    expect(result).toBeDefined();
    expect(result!.value).toBe(128);
    expect(result!.unit.symbol).toBe('kB');
    expect(result!.separator).toBe('');
  });

  it('parses "1024 B"', () => {
    const result = parseUnit('1024 B');
    expect(result).toBeDefined();
    expect(result!.value).toBe(1024);
    expect(result!.unit.symbol).toBe('B');
    expect(result!.separator).toBe(' ');
  });

  it('parses "1.5GiB"', () => {
    const result = parseUnit('1.5GiB');
    expect(result).toBeDefined();
    expect(result!.value).toBe(1.5);
    expect(result!.unit.symbol).toBe('GiB');
  });

  it('parses "1024 bit" with space', () => {
    const result = parseUnit('1024 bit');
    expect(result).toBeDefined();
    expect(result!.value).toBe(1024);
    expect(result!.unit.symbol).toBe('bit');
    expect(result!.separator).toBe(' ');
  });

  it('parses scientific notation "1e3kB"', () => {
    const result = parseUnit('1e3kB');
    expect(result).toBeDefined();
    expect(result!.value).toBe(1000);
    expect(result!.unit.symbol).toBe('kB');
  });

  it('parses negative "+128kB"', () => {
    const result = parseUnit('+128kB');
    expect(result).toBeDefined();
    expect(result!.value).toBe(128);
    expect(result!.unit.symbol).toBe('kB');
  });

  it('parses leading/trailing whitespace " 128 kB "', () => {
    const result = parseUnit(' 128 kB ');
    expect(result).toBeDefined();
    expect(result!.value).toBe(128);
    expect(result!.unit.symbol).toBe('kB');
  });

  it('returns undefined for plain number "128"', () => {
    expect(parseUnit('128')).toBeUndefined();
  });

  it('returns undefined for invalid text "abc"', () => {
    expect(parseUnit('abc')).toBeUndefined();
  });

  it('returns undefined for unknown unit "123xyz"', () => {
    expect(parseUnit('123xyz')).toBeUndefined();
  });

  it('returns undefined for unit without number "kB"', () => {
    expect(parseUnit('kB')).toBeUndefined();
  });

  it('returns undefined for empty string', () => {
    expect(parseUnit('')).toBeUndefined();
  });
});

describe('findUnit', () => {
  it('finds Kilobyte by symbol "kB"', () => {
    expect(findUnit('kB')?.name).toBe('Kilobyte');
  });

  it('finds Byte by symbol "B"', () => {
    expect(findUnit('B')?.name).toBe('Byte');
  });

  it('returns undefined for unknown symbol', () => {
    expect(findUnit('xyz')).toBeUndefined();
  });
});

describe('convertDigitalUnits', () => {
  it('converts 128kB to bytes', () => {
    const kB = UNITS.find((u) => u.symbol === 'kB')!;
    const B = UNITS.find((u) => u.symbol === 'B')!;
    const result = convertDigitalUnits({ value: 128, from: kB, to: B });
    expect(result.result).toBe(128 * 1000);
    expect(result.resultFormatted).toBe('128000');
    expect(result.inputFormatted).toBe('128');
    expect(result.from.symbol).toBe('kB');
    expect(result.to.symbol).toBe('B');
  });

  it('converts 1GiB to GB', () => {
    const gib = UNITS.find((u) => u.symbol === 'GiB')!;
    const gb = UNITS.find((u) => u.symbol === 'GB')!;
    const result = convertDigitalUnits({ value: 1, from: gib, to: gb });
    expect(result.result).toBeCloseTo(1.073741824, 6);
  });

  it('handles zero input', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    const result = convertDigitalUnits({ value: 0, from: bit, to: byte });
    expect(result.result).toBe(0);
    expect(result.resultFormatted).toBe('0');
  });

  it('handles negative values', () => {
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const byte = UNITS.find((u) => u.symbol === 'B')!;
    const result = convertDigitalUnits({ value: -8, from: bit, to: byte });
    expect(result.result).toBe(-1);
    expect(result.resultFormatted).toBe('-1');
  });

  it('handles large numbers with scientific notation', () => {
    const piB = UNITS.find((u) => u.symbol === 'PiB')!;
    const bit = UNITS.find((u) => u.symbol === 'bit')!;
    const result = convertDigitalUnits({ value: 1, from: piB, to: bit });
    expect(result.resultFormatted).toMatch(/e\+/);
  });
});
