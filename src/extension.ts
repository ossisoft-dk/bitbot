import * as vscode from 'vscode';
import { UnitDef, convertDigitalUnits, parseUnit } from './converter';
import { formatConversionResult } from './formatter';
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
      let fromDisplayName = '';
      let toDisplayName = '';

      if (hasSelection) {
        const selectedText = editor!.document.getText(selection);
        const parsed = parseUnit(selectedText);
        if (parsed) {
          from = parsed.unit;
          value = parsed.value;
          outputSeparator = parsed.separator;
          hasInputUnit = true;
          fromDisplayName = parsed.detectedAsName ? parsed.unit.name : parsed.unit.symbol;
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
          fromDisplayName = parsed.detectedAsName ? parsed.unit.name : parsed.unit.symbol;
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
      toDisplayName = toItem.name;

      const conversion = convertDigitalUnits({ value, from: from!, to, fromDisplayName, toDisplayName });
      const outputText = hasInputUnit
        ? formatConversionResult(value, from!, conversion.result, to, outputSeparator, fromDisplayName, toDisplayName)
        : conversion.resultFormatted;

      if (editor) {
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
        `${conversion.inputFormatted} ${conversion.fromDisplayName} = ${conversion.resultFormatted} ${conversion.toDisplayName}`,
      );
    },
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
