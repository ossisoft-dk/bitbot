export interface UnitDef {
  name: string;
  symbol: string;
  toBits: number;
}

export const UNITS: UnitDef[] = [
  { name: 'Bit', symbol: 'bit', toBits: 1 },
  { name: 'Byte', symbol: 'B', toBits: 8 },
  { name: 'Kibibit', symbol: 'Kib', toBits: 1024 },
  { name: 'Kibibyte', symbol: 'KiB', toBits: 8192 },
  { name: 'Mebibit', symbol: 'Mib', toBits: 1048576 },
  { name: 'Mebibyte', symbol: 'MiB', toBits: 8388608 },
  { name: 'Gibibit', symbol: 'Gib', toBits: 1073741824 },
  { name: 'Gibibyte', symbol: 'GiB', toBits: 8589934592 },
  { name: 'Tebibit', symbol: 'Tib', toBits: 1099511627776 },
  { name: 'Tebibyte', symbol: 'TiB', toBits: 8796093022208 },
  { name: 'Pebibit', symbol: 'Pib', toBits: 1125899906842624 },
  { name: 'Pebibyte', symbol: 'PiB', toBits: 9007199254740880 },
  { name: 'Kilobit', symbol: 'kbit', toBits: 1000 },
  { name: 'Kilobyte', symbol: 'kB', toBits: 8000 },
  { name: 'Megabit', symbol: 'Mbit', toBits: 1000000 },
  { name: 'Megabyte', symbol: 'MB', toBits: 8000000 },
  { name: 'Gigabit', symbol: 'Gbit', toBits: 1000000000 },
  { name: 'Gigabyte', symbol: 'GB', toBits: 8000000000 },
  { name: 'Terabit', symbol: 'Tbit', toBits: 1000000000000 },
  { name: 'Terabyte', symbol: 'TB', toBits: 8000000000000 },
  { name: 'Petabit', symbol: 'Pbit', toBits: 1000000000000000 },
  { name: 'Petabyte', symbol: 'PB', toBits: 8000000000000000 },
];

export function convert(value: number, from: UnitDef, to: UnitDef): number {
  const bits = value * from.toBits;
  return bits / to.toBits;
}

export function findUnit(symbol: string): UnitDef | undefined {
  // Priority 1: exact symbol match (preserves existing behavior)
  const exact = UNITS.find((u) => u.symbol === symbol);
  if (exact) return exact;
  // Priority 2: case-insensitive symbol match
  const lower = symbol.toLowerCase();
  const bySymbol = UNITS.find((u) => u.symbol.toLowerCase() === lower);
  if (bySymbol) return bySymbol;
  // Priority 3: case-insensitive name match
  return UNITS.find((u) => u.name.toLowerCase() === lower);
}

export interface FindUnitResult {
  unit: UnitDef;
  detectedAsName: boolean;
}

export function findUnitWithDetection(symbol: string): FindUnitResult | undefined {
  // Priority 1: exact symbol match
  const exact = UNITS.find((u) => u.symbol === symbol);
  if (exact) return { unit: exact, detectedAsName: false };
  // Priority 2: case-insensitive symbol match
  const lower = symbol.toLowerCase();
  const bySymbol = UNITS.find((u) => u.symbol.toLowerCase() === lower);
  if (bySymbol) return { unit: bySymbol, detectedAsName: false };
  // Priority 3: case-insensitive name match
  const byName = UNITS.find((u) => u.name.toLowerCase() === lower);
  if (byName) return { unit: byName, detectedAsName: true };
  return undefined;
}

export interface ConversionResult {
  result: number;
  resultFormatted: string;
  inputFormatted: string;
  from: UnitDef;
  to: UnitDef;
  fromDisplayName: string;
  toDisplayName: string;
}

function formatNumber(value: number): string {
  if (value === 0) {
    return '0';
  }
  const abs = Math.abs(value);
  if (abs >= 1e15 || abs < 1e-10) {
    return value.toExponential(6);
  }
  let str = value.toFixed(10);
  str = str.replace(/(\.\d*?)0+$/, '$1');
  str = str.replace(/\.$/, '');
  return str;
}

export function convertDigitalUnits(input: {
  value: number;
  from: UnitDef;
  to: UnitDef;
  fromDisplayName: string;
  toDisplayName: string;
}): ConversionResult {
  const result = convert(input.value, input.from, input.to);
  return {
    result,
    resultFormatted: formatNumber(result),
    inputFormatted: formatNumber(input.value),
    from: input.from,
    to: input.to,
    fromDisplayName: input.fromDisplayName,
    toDisplayName: input.toDisplayName,
  };
}

export function parseUnit(text: string): { value: number; unit: UnitDef; separator: string; detectedAsName: boolean } | undefined {
  const match = text.match(/^\s*([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)(\s?)([a-zA-Z]+)\s*$/);
  if (!match) {
    return undefined;
  }

  const value = parseFloat(match[1]);
  const separator = match[2];
  const symbol = match[3];
  const result = findUnitWithDetection(symbol);
  if (!result || isNaN(value)) {
    return undefined;
  }

  return { value, unit: result.unit, separator, detectedAsName: result.detectedAsName };
}
