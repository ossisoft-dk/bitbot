export function formatConversionResult(
  inputValue: number,
  inputUnit: { symbol: string },
  result: number,
  resultUnit: { symbol: string },
  separator: string,
  fromDisplayName: string,
  toDisplayName: string,
): string {
  const resultFormatted = formatNumber(result);
  return `${resultFormatted}${separator}${toDisplayName}`;
}

export function formatNumber(value: number): string {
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
