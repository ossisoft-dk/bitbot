import * as vscode from 'vscode';
import { UnitDef, UNITS } from './converter';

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

export async function showValueInput(): Promise<number | undefined> {
  const raw = await vscode.window.showInputBox({
    placeHolder: 'Enter a numeric value',
    validateInput: (text) => {
      const num = parseFloat(text);
      return isNaN(num) ? 'Please enter a valid number' : null;
    },
  });

  if (raw === undefined) {
    return undefined;
  }

  const value = parseFloat(raw);
  return isNaN(value) ? undefined : value;
}
