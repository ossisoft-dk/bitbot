import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as vscode from 'vscode';

const { window, commands } = vscode as any;

describe('bitbot.convert command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (globalThis as any).__bitbotMocks.resetMocks();
  });

  it('should register the command', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    expect(commands.registerCommand).toHaveBeenCalledWith('bitbot.convert', expect.any(Function));
  });

  it('should call showQuickPick once when selection has unit (auto-detects from)', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });

    await commandFn();

    // Auto-detected "from" from selection, only 1 call for "to"
    expect((globalThis as any).__bitbotMocks.getQuickPickCallCount()).toBe(1);
  });

  it('should call showInputBox when no selection', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);

    // Override activeTextEditor to have no selection
    (globalThis as any).__bitbotMocks.setActiveEditor(null);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    (globalThis as any).__bitbotMocks.setInputBoxReturnValue('128');
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Kilobyte', description: 'kB' });

    await commandFn();

    expect((globalThis as any).__bitbotMocks.getInputBoxCallCount()).toBe(1);
  });

  it('should replace selected text with result', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });

    await commandFn();

    const calls = (globalThis as any).__bitbotMocks.getTextEditCalls();
    expect(calls.length).toBe(1);
    expect(calls[0].type).toBe('replace');
  });

  it('should show information message with conversion result', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });

    await commandFn();

    expect(window.showInformationMessage).toHaveBeenCalled();
  });

  it('should insert at cursor when no selection', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);

    const insertCalls: any[] = [];
    // Set an editor with empty selection (editor exists, but no selection)
    (globalThis as any).__bitbotMocks.setActiveEditor({
      selection: { isEmpty: true, active: { line: 5, character: 10 } },
      document: { getText: () => '' },
      edit: vi.fn(async (callback: any) => {
        const mockEdit = {
          insert: (pos: any, text: string) => { insertCalls.push({ type: 'insert', position: pos, text }); },
        };
        callback(mockEdit);
        return true;
      }),
    });

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    (globalThis as any).__bitbotMocks.setInputBoxReturnValue('128');
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });

    await commandFn();

    expect(insertCalls.length).toBe(1);
    expect(insertCalls[0].type).toBe('insert');
  });

  it('should show error message when selected text is not a valid number or unit', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    const bitbotMocks = (globalThis as any).__bitbotMocks;
    // Set editor with a non-numeric selection
    bitbotMocks.setActiveEditor({
      selection: { isEmpty: false, active: { line: 0, character: 0 } },
      document: { getText: () => 'abc' },
      edit: vi.fn(async (callback: any) => {
        const mockEdit = {
          replace: (range: any, text: string) => {},
          insert: (pos: any, text: string) => {},
        };
        callback(mockEdit);
        return true;
      }),
    });

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    await commandFn();

    expect(window.showErrorMessage).toHaveBeenCalledWith(
      'Selected text "abc" is not a valid number',
    );
  });

  it('should use parseFloat when selection has no unit', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    const bitbotMocks = (globalThis as any).__bitbotMocks;
    // Set editor with a numeric selection (no unit)
    bitbotMocks.setActiveEditor({
      selection: { isEmpty: false, active: { line: 0, character: 0 } },
      document: { getText: () => '128' },
      edit: vi.fn(async (callback: any) => {
        const mockEdit = {
          replace: (range: any, text: string) => {},
          insert: (pos: any, text: string) => {},
        };
        callback(mockEdit);
        return true;
      }),
    });

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });

    await commandFn();

    // Should call showQuickPick twice (from + to) since no unit was auto-detected
    expect(bitbotMocks.getQuickPickCallCount()).toBe(2);
    expect(window.showInformationMessage).toHaveBeenCalled();
  });

  it('should return early when from QuickPick is cancelled', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    const bitbotMocks = (globalThis as any).__bitbotMocks;
    // No selection so it goes through InputBox
    bitbotMocks.setActiveEditor(null);
    bitbotMocks.setInputBoxReturnValue('128');
    // Cancel from QuickPick (return undefined)
    bitbotMocks.setQuickPickReturnValue(undefined);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    await commandFn();

    expect(window.showInformationMessage).not.toHaveBeenCalled();
  });

  it('should return early when to QuickPick is cancelled', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    const bitbotMocks = (globalThis as any).__bitbotMocks;
    bitbotMocks.setActiveEditor(null);
    bitbotMocks.setInputBoxReturnValue('128kB');
    // First QuickPick (from) returns a unit, second (to) returns undefined
    bitbotMocks.setQuickPickReturnValue([
      { label: 'Kilobyte', description: 'kB' },
      undefined,
    ]);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    await commandFn();

    expect(window.showInformationMessage).not.toHaveBeenCalled();
  });

  it('should return early when InputBox is cancelled', async () => {
    const { activate } = await import('./extension.js');
    const mockContext = { subscriptions: [] as any[] } as any;
    activate(mockContext);
    const bitbotMocks = (globalThis as any).__bitbotMocks;
    bitbotMocks.setActiveEditor(null);
    bitbotMocks.setInputBoxReturnValue(undefined);

    const commandFn = (commands.registerCommand as any).mock.calls[0][1];
    await commandFn();

    expect(window.showInformationMessage).not.toHaveBeenCalled();
  });
});
