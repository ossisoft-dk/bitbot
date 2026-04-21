import { describe, it, expect } from 'vitest';
import { convert, parseUnit, findUnit, UNITS, convertDigitalUnits } from './converter';
import { formatConversionResult } from './formatter';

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

  it.each([
    ['128kB', 'kB', 'Kilobyte'],
    ['128KB', 'KB', 'Kilobyte'],
    ['128kilobyte', 'kilobyte', 'Kilobyte'],
    ['128 KILOBYTE', 'KILOBYTE', 'Kilobyte'],
    ['128 Kilobyte', 'Kilobyte', 'Kilobyte'],
    ['128kilobyte', 'kilobyte', 'Kilobyte'],
    ['128 kilobyte', 'kilobyte', 'Kilobyte'],
    ['128B', 'B', 'Byte'],
    ['128b', 'b', 'Byte'],
    ['128BYTE', 'BYTE', 'Byte'],
    ['128byte', 'byte', 'Byte'],
    ['128 Byte', 'Byte', 'Byte'],
    ['128bit', 'bit', 'Bit'],
    ['128BIT', 'BIT', 'Bit'],
    ['128Bit', 'Bit', 'Bit'],
    ['128 bit', 'bit', 'Bit'],
    ['128kibibyte', 'kibibyte', 'Kibibyte'],
    ['128KIBIBYTE', 'KIBIBYTE', 'Kibibyte'],
    ['128kibibit', 'kibibit', 'Kibibit'],
    ['128KIBIBIT', 'KIBIBIT', 'Kibibit'],
    ['128mebibyte', 'mebibyte', 'Mebibyte'],
    ['128MEBIBYTE', 'MEBIBYTE', 'Mebibyte'],
    ['128mebibit', 'mebibit', 'Mebibit'],
    ['128MEBIBIT', 'MEBIBIT', 'Mebibit'],
    ['128gibibyte', 'gibibyte', 'Gibibyte'],
    ['128GIBIBYTE', 'GIBIBYTE', 'Gibibyte'],
    ['128gibibit', 'gibibit', 'Gibibit'],
    ['128GIBIBIT', 'GIBIBIT', 'Gibibit'],
    ['128tebibyte', 'tebibyte', 'Tebibyte'],
    ['128TEBIBYTE', 'TEBIBYTE', 'Tebibyte'],
    ['128tebibit', 'tebibit', 'Tebibit'],
    ['128TEBIBIT', 'TEBIBIT', 'Tebibit'],
    ['128pebibyte', 'pebibyte', 'Pebibyte'],
    ['128PEBIBYTE', 'PEBIBYTE', 'Pebibyte'],
    ['128pebibit', 'pebibit', 'Pebibit'],
    ['128PEBIBIT', 'PEBIBIT', 'Pebibit'],
    ['128kilobit', 'kilobit', 'Kilobit'],
    ['128KILOBIT', 'KILOBIT', 'Kilobit'],
    ['128megabit', 'megabit', 'Megabit'],
    ['128MEGABIT', 'MEGABIT', 'Megabit'],
    ['128gigabit', 'gigabit', 'Gigabit'],
    ['128GIGABIT', 'GIGABIT', 'Gigabit'],
    ['128terabit', 'terabit', 'Terabit'],
    ['128TERABIT', 'TERABIT', 'Terabit'],
    ['128petabit', 'petabit', 'Petabit'],
    ['128PETABIT', 'PETABIT', 'Petabit'],
    ['128megabyte', 'megabyte', 'Megabyte'],
    ['128MEGABYTE', 'MEGABYTE', 'Megabyte'],
    ['128gigabyte', 'gigabyte', 'Gigabyte'],
    ['128GIGABYTE', 'GIGABYTE', 'Gigabyte'],
    ['128terabyte', 'terabyte', 'Terabyte'],
    ['128TERABYTE', 'TERABYTE', 'Terabyte'],
    ['128petabyte', 'petabyte', 'Petabyte'],
    ['128PETABYTE', 'PETABYTE', 'Petabyte'],
  ])('parseUnit("%s") returns correct unit', (input, expectedSymbol, expectedName) => {
    const result = parseUnit(input);
    expect(result).toBeDefined();
    expect(result!.unit.name).toBe(expectedName);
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

  it.each([
    ['bit', 'Bit'],
    ['BIT', 'Bit'],
    ['b', 'Byte'],
    ['B', 'Byte'],
    ['BYTE', 'Byte'],
    ['Kib', 'Kibibit'],
    ['kib', 'Kibibit'],
    ['KIB', 'Kibibit'],
    ['KiB', 'Kibibyte'],
    ['kibibyte', 'Kibibyte'],
    ['KIBIBYTE', 'Kibibyte'],
    ['Mib', 'Mebibit'],
    ['mib', 'Mebibit'],
    ['MIB', 'Mebibit'],
    ['MiB', 'Mebibyte'],
    ['mebibyte', 'Mebibyte'],
    ['MEBIBYTE', 'Mebibyte'],
    ['Gib', 'Gibibit'],
    ['gib', 'Gibibit'],
    ['GIB', 'Gibibit'],
    ['GiB', 'Gibibyte'],
    ['gibibyte', 'Gibibyte'],
    ['GIBIBYTE', 'Gibibyte'],
    ['Tib', 'Tebibit'],
    ['tib', 'Tebibit'],
    ['TIB', 'Tebibit'],
    ['TiB', 'Tebibyte'],
    ['tebibyte', 'Tebibyte'],
    ['TEBIBYTE', 'Tebibyte'],
    ['Pib', 'Pebibit'],
    ['pib', 'Pebibit'],
    ['PIB', 'Pebibit'],
    ['PiB', 'Pebibyte'],
    ['pebibyte', 'Pebibyte'],
    ['PEBIBYTE', 'Pebibyte'],
    ['kbit', 'Kilobit'],
    ['KBIT', 'Kilobit'],
    ['Kbit', 'Kilobit'],
    ['kB', 'Kilobyte'],
    ['KB', 'Kilobyte'],
    ['kb', 'Kilobyte'],
    ['Mbit', 'Megabit'],
    ['MBIT', 'Megabit'],
    ['Mbit', 'Megabit'],
    ['MB', 'Megabyte'],
    ['mb', 'Megabyte'],
    ['GB', 'Gigabyte'],
    ['gb', 'Gigabyte'],
    ['Gbit', 'Gigabit'],
    ['GBIT', 'Gigabit'],
    ['Gbit', 'Gigabit'],
    ['Tbit', 'Terabit'],
    ['TBIT', 'Terabit'],
    ['Tbit', 'Terabit'],
    ['TB', 'Terabyte'],
    ['tb', 'Terabyte'],
    ['Pbit', 'Petabit'],
    ['PBIT', 'Petabit'],
    ['Pbit', 'Petabit'],
    ['PB', 'Petabyte'],
    ['pb', 'Petabyte'],
  ])('findUnit("%s") returns correct unit', (input, expectedName) => {
    const result = findUnit(input);
    expect(result?.name).toBe(expectedName);
  });

  it.each([
    ['kilobit', 'Kilobit', 'KILOBIT'],
    ['kilobyte', 'Kilobyte', 'KILOBYTE'],
    ['megabit', 'Megabit', 'MEGABIT'],
    ['megabyte', 'Megabyte', 'MEGABYTE'],
    ['gigabit', 'Gigabit', 'GIGABIT'],
    ['gigabyte', 'Gigabyte', 'GIGABYTE'],
    ['terabit', 'Terabit', 'TERABIT'],
    ['terabyte', 'Terabyte', 'TERABYTE'],
    ['petabit', 'Petabit', 'PETABIT'],
    ['petabyte', 'Petabyte', 'PETABYTE'],
    ['kibibit', 'Kibibit', 'KIBIBIT'],
    ['kibibyte', 'Kibibyte', 'KIBIBYTE'],
    ['mebibit', 'Mebibit', 'MEBIBIT'],
    ['mebibyte', 'Mebibyte', 'MEBIBYTE'],
    ['gibibit', 'Gibibit', 'GIBIBIT'],
    ['gibibyte', 'Gibibyte', 'GIBIBYTE'],
    ['tebibit', 'Tebibit', 'TEBIBIT'],
    ['tebibyte', 'Tebibyte', 'TEBIBYTE'],
    ['pebibit', 'Pebibit', 'PEBIBIT'],
    ['pebibyte', 'Pebibyte', 'PEBIBYTE'],
    ['bit', 'Bit', 'BIT'],
    ['byte', 'Byte', 'BYTE'],
  ])('findUnit full name "%s" returns %s', (input, expectedName) => {
    expect(findUnit(input)?.name).toBe(expectedName);
  });
});

describe('parseUnit full-name detection', () => {
  it('marks unit as detected by full name when input is "128kilobyte"', () => {
    const result = parseUnit('128kilobyte');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(true);
  });

  it('marks unit as NOT detected by full name when input is "128kB"', () => {
    const result = parseUnit('128kB');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(false);
  });

  it('marks unit as detected by full name when input is "128 Kilobyte"', () => {
    const result = parseUnit('128 Kilobyte');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(true);
  });

  it('marks unit as NOT detected by full name when input is "128 B"', () => {
    const result = parseUnit('128 B');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(false);
  });

  it('marks unit as detected by full name for "1024 gibibyte"', () => {
    const result = parseUnit('1024 gibibyte');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(true);
  });

  it('marks unit as NOT detected by full name for "1024 GiB"', () => {
    const result = parseUnit('1024 GiB');
    expect(result).toBeDefined();
    expect(result!.detectedAsName).toBe(false);
  });
});

describe('convertDigitalUnits full-name preservation', () => {
  it('preserves full name in output when input was detected by full name', () => {
    const kB = UNITS.find((u) => u.name === 'Kilobyte')!;
    const B = UNITS.find((u) => u.name === 'Byte')!;
    const result = convertDigitalUnits({
      value: 128,
      from: kB,
      to: B,
      fromDisplayName: 'Kilobyte',
      toDisplayName: 'B',
    });
    expect(result.fromDisplayName).toBe('Kilobyte');
    expect(result.toDisplayName).toBe('B');
  });

  it('preserves symbol in output when input was detected by symbol', () => {
    const kB = UNITS.find((u) => u.symbol === 'kB')!;
    const B = UNITS.find((u) => u.symbol === 'B')!;
    const result = convertDigitalUnits({
      value: 128,
      from: kB,
      to: B,
      fromDisplayName: 'kB',
      toDisplayName: 'B',
    });
    expect(result.fromDisplayName).toBe('kB');
    expect(result.toDisplayName).toBe('B');
  });
});

describe('formatConversionResult full-name preservation', () => {
  it('uses full name when fromDisplayName is a full unit name', () => {
    const result = formatConversionResult(
      128,
      { symbol: 'kB' },
      128000,
      { symbol: 'B' },
      '',
      'Kilobyte',
      'Byte',
    );
    expect(result).toBe('128000Byte');
  });

  it('uses full name with space separator when fromDisplayName is a full unit name', () => {
    const result = formatConversionResult(
      128,
      { symbol: 'kB' },
      128000,
      { symbol: 'B' },
      ' ',
      'Kilobyte',
      'Byte',
    );
    expect(result).toBe('128000 Byte');
  });

  it('uses symbol when fromDisplayName is a symbol', () => {
    const result = formatConversionResult(
      128,
      { symbol: 'kB' },
      128000,
      { symbol: 'B' },
      '',
      'kB',
      'B',
    );
    expect(result).toBe('128000B');
  });
});

describe('formatConversionResult full-name in output', () => {
  it('includes full name in formatted output when to unit was detected by full name', () => {
    const result = formatConversionResult(
      128,
      { symbol: 'kB' },
      128000,
      { symbol: 'B' },
      '',
      'Kilobyte',
      'Byte',
    );
    expect(result).toContain('Byte');
  });

  it('includes symbol in formatted output when to unit was detected by symbol', () => {
    const result = formatConversionResult(
      128,
      { symbol: 'kB' },
      128000,
      { symbol: 'B' },
      '',
      'kB',
      'B',
    );
    expect(result).toContain('B');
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
