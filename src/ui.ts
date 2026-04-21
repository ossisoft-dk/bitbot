import * as vscode from 'vscode';
import { UnitDef, UNITS, parseUnit } from './converter';

export async function showUnitQuickPick(
  placeholder: string,
): Promise<UnitDef | undefined> {
  const items = UNITS.map((u) => ({
    label: u.name,
    description: u.symbol,
  }));

  const item = await vscode.window.showQuickPick(items, {
    placeHolder: placeholder,
  });

  if (!item) {
    return undefined;
  }

  return UNITS.find((u) => u.name === item.label)!;
}

export async function showValueInput(): Promise<
  { value: number; unit: UnitDef | undefined; separator: string; detectedAsName: boolean } | undefined
> {
  const raw = await vscode.window.showInputBox({
    placeHolder: 'Enter a numeric value (e.g. 128kB)',
    validateInput: (text) => {
      const parsed = parseUnit(text);
      if (parsed) {
        return null;
      }
      const num = parseFloat(text);
      return isNaN(num) ? 'Please enter a valid number or unit (e.g. 128kB)' : null;
    },
  });

  if (raw === undefined) {
    return undefined;
  }

  const parsed = parseUnit(raw);
  if (parsed) {
    return parsed;
  }

  const value = parseFloat(raw);
  return isNaN(value)
    ? undefined
    : { value, unit: undefined, separator: ' ', detectedAsName: false };
}
