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
  return UNITS.find((u) => u.symbol === symbol);
}

export function parseUnit(text: string): { value: number; unit: UnitDef; separator: string } | undefined {
  const match = text.match(/^\s*([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)(\s?)([a-zA-Z]+)\s*$/);
  if (!match) {
    return undefined;
  }

  const value = parseFloat(match[1]);
  const separator = match[2];
  const symbol = match[3];
  const unit = findUnit(symbol);
  if (!unit || isNaN(value)) {
    return undefined;
  }

  return { value, unit, separator };
}
