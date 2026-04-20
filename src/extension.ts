import * as vscode from 'vscode';
import { UnitDef, convert, parseUnit } from './converter';
import { formatNumber } from './formatter';
import { showUnitQuickPick, showValueInput } from './ui';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    'bitbot.convert',
    async () => {
      const editor = vscode.window.activeTextEditor;
      const selection = editor?.selection;
      const hasSelection = selection && !selection.isEmpty;

      let from: UnitDef | undefined;
      let value: number;
      let outputSeparator = '';
      let hasInputUnit = false;

      if (hasSelection) {
        const selectedText = editor!.document.getText(selection);
        const parsed = parseUnit(selectedText);
        if (parsed) {
          from = parsed.unit;
          value = parsed.value;
          outputSeparator = parsed.separator;
          hasInputUnit = true;
        } else {
          const floatVal = parseFloat(selectedText);
          if (isNaN(floatVal)) {
            vscode.window.showErrorMessage(
              `Selected text "${selectedText}" is not a valid number`,
            );
            return;
          }
          value = floatVal;
        }
      } else {
        const parsed = await showValueInput();
        if (parsed === undefined) {
          return;
        }
        value = parsed.value;
        if (parsed.unit) {
          from = parsed.unit;
          outputSeparator = parsed.separator;
          hasInputUnit = true;
        }
      }

      if (!from) {
        const fromItem = await showUnitQuickPick('Select unit to convert from');
        if (!fromItem) {
          return;
        }
        from = fromItem;
      }

      const toItem = await showUnitQuickPick('Select unit to convert to');
      if (!toItem) {
        return;
      }

      const to = toItem;

      const result = convert(value, from, to);
      const formatted = formatNumber(result);

      if (editor) {
        const outputText = hasInputUnit
          ? `${formatted}${outputSeparator}${to.symbol}`
          : formatted;
        if (hasSelection) {
          await editor.edit((edit) => {
            edit.replace(selection!, outputText);
          });
        } else {
          const position = selection!.active;
          await editor.edit((edit) => {
            edit.insert(position, outputText);
          });
        }
      }

      vscode.window.showInformationMessage(
        `${formatNumber(value)} ${from.symbol} = ${formatted} ${to.symbol}`,
      );
    },
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
