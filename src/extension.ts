import * as vscode from 'vscode';
import { convert } from './converter';
import { formatNumber } from './formatter';
import { showUnitQuickPick, showValueInput } from './ui';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    'bitbot.convert',
    async () => {
      const editor = vscode.window.activeTextEditor;
      const selection = editor?.selection;
      const hasSelection = selection && !selection.isEmpty;

      const from = await showUnitQuickPick('Select unit to convert from');
      if (!from) {
        return;
      }

      let value: number;
      if (hasSelection) {
        const selectedText = editor!.document.getText(selection);
        const parsed = parseFloat(selectedText);
        if (isNaN(parsed)) {
          vscode.window.showErrorMessage(
            `Selected text "${selectedText}" is not a valid number`,
          );
          return;
        }
        value = parsed;
      } else {
        const parsed = await showValueInput();
        if (parsed === undefined) {
          return;
        }
        value = parsed;
      }

      const to = await showUnitQuickPick('Select unit to convert to');
      if (!to) {
        return;
      }

      const result = convert(value, from, to);
      const formatted = formatNumber(result);

      if (editor) {
        if (hasSelection) {
          await editor.edit((edit) => {
            edit.replace(selection!, formatted);
          });
        } else {
          const position = selection!.active;
          await editor.edit((edit) => {
            edit.insert(position, formatted);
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
