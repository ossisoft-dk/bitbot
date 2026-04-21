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
});
