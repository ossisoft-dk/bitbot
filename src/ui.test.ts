import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as vscode from 'vscode';

const { window } = vscode as any;

describe('showUnitQuickPick', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (globalThis as any).__bitbotMocks.resetMocks();
  });

  it('returns undefined when cancelled', async () => {
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue(undefined);
    const { showUnitQuickPick } = await import('./ui.js');
    const result = await showUnitQuickPick('Pick one');
    expect(result).toBeUndefined();
    expect(window.showQuickPick).toHaveBeenCalled();
  });

  it('returns the matched unit when selected', async () => {
    const { showUnitQuickPick } = await import('./ui.js');
    (globalThis as any).__bitbotMocks.setQuickPickReturnValue({ label: 'Byte', description: 'B' });
    const result = await showUnitQuickPick('Pick one');
    expect(result).toBeDefined();
    expect(result!.symbol).toBe('B');
  });
});

describe('showValueInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (globalThis as any).__bitbotMocks.resetMocks();
  });

  it('returns undefined when InputBox is cancelled', async () => {
    const { showValueInput } = await import('./ui.js');
    const result = await showValueInput();
    expect(result).toBeUndefined();
  });

  it('returns parsed result when input has unit', async () => {
    const { showValueInput } = await import('./ui.js');
    (globalThis as any).__bitbotMocks.setInputBoxReturnValue('128kB');
    const result = await showValueInput();
    expect(result).toBeDefined();
    expect(result!.value).toBe(128);
    expect(result!.unit).toBeDefined();
    expect(result!.unit!.symbol).toBe('kB');
  });

  it('returns result with no unit when input is just a number', async () => {
    const { showValueInput } = await import('./ui.js');
    (globalThis as any).__bitbotMocks.setInputBoxReturnValue('128');
    const result = await showValueInput();
    expect(result).toBeDefined();
    expect(result!.value).toBe(128);
    expect(result!.unit).toBeUndefined();
    expect(result!.separator).toBe(' ');
  });

  it('shows validation error for invalid input', async () => {
    let validateFn: ((text: string) => string | null) | undefined;
    (window.showInputBox as any) = vi.fn(async (options: any) => {
      validateFn = options.validateInput;
      return undefined;
    });
    const { showValueInput } = await import('./ui.js');
    await showValueInput();
    expect(validateFn).toBeDefined();
    expect(validateFn!('notanumber')).toBe('Please enter a valid number or unit (e.g. 128kB)');
  });

  it('passes validation for valid input', async () => {
    let validateFn: ((text: string) => string | null) | undefined;
    (window.showInputBox as any) = vi.fn(async (options: any) => {
      validateFn = options.validateInput;
      return undefined;
    });
    const { showValueInput } = await import('./ui.js');
    await showValueInput();
    expect(validateFn!('128kB')).toBeNull();
  });
});
