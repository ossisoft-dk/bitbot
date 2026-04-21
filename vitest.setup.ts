import { vi } from 'vitest';

let quickPickReturnValue: Array<{ label: string; description?: string }> | null | undefined = null;
let quickPickExplicitlySet = false;
let quickPickCallCount = 0;
let inputBoxReturnValue: string | null | undefined = null;
let inputBoxExplicitlySet = false;
let inputBoxCallCount = 0;
const mockTextEditCalls: Array<{ type: string; range?: any; text?: string; position?: any }> = [];

const editorRef: { current: any } = {
  current: {
    get selection() { return { isEmpty: false, active: { line: 0, character: 0 } }; },
    get document() { return { getText: () => '128kB' }; },
    edit: vi.fn(async (callback: (edit: any) => void) => {
      const mockEdit = {
        replace: (range: any, text: string) => { mockTextEditCalls.push({ type: 'replace', range, text }); },
        insert: (position: any, text: string) => { mockTextEditCalls.push({ type: 'insert', position, text }); },
      };
      callback(mockEdit);
      return true;
    }),
  },
};

const mockWindow: any = {
  get activeTextEditor() { return editorRef.current; },
  showQuickPick: vi.fn(async (items: Array<{ label: string; description?: string }>) => {
    quickPickCallCount++;
    if (quickPickExplicitlySet) return quickPickReturnValue;
    return items[quickPickCallCount - 1] ?? items[0] ?? null;
  }),
  showInputBox: vi.fn(async () => {
    inputBoxCallCount++;
    if (inputBoxExplicitlySet) return inputBoxReturnValue;
    return undefined;
  }),
  showErrorMessage: vi.fn(async () => {}),
  showInformationMessage: vi.fn(async () => {}),
};

const mockCommands = {
  registerCommand: vi.fn((name: string, callback: any) => ({ dispose: () => {} })),
};

vi.mock('vscode', () => ({
  __esModule: true,
  window: mockWindow,
  commands: mockCommands,
  Uri: { file: (path: string) => ({ fsPath: path }) },
  ExtensionContext: class {},
}));

// Expose test helpers globally
declare global {
  // eslint-disable-next-line no-var
  var __bitbotMocks: {
    getQuickPickCallCount: () => number;
    getInputBoxCallCount: () => number;
    getTextEditCalls: () => typeof mockTextEditCalls;
    resetMocks: () => void;
    setQuickPickReturnValue: (value: any) => void;
    setInputBoxReturnValue: (value: any) => void;
    setActiveEditor: (editor: any) => void;
  };
}

globalThis.__bitbotMocks = {
  getQuickPickCallCount: () => quickPickCallCount,
  getInputBoxCallCount: () => inputBoxCallCount,
  getTextEditCalls: () => mockTextEditCalls,
  resetMocks: () => {
    quickPickCallCount = 0;
    quickPickExplicitlySet = false;
    quickPickReturnValue = null;
    inputBoxCallCount = 0;
    inputBoxExplicitlySet = false;
    inputBoxReturnValue = null;
    mockTextEditCalls.length = 0;
    editorRef.current = {
      selection: { isEmpty: false, active: { line: 0, character: 0 } },
      document: { getText: () => '128kB' },
      edit: vi.fn(async (callback: any) => {
        const mockEdit = {
          replace: (range: any, text: string) => { mockTextEditCalls.push({ type: 'replace', range, text }); },
          insert: (position: any, text: string) => { mockTextEditCalls.push({ type: 'insert', position, text }); },
        };
        callback(mockEdit);
        return true;
      }),
    };
  },
  setQuickPickReturnValue: (value: any) => { quickPickReturnValue = value; quickPickExplicitlySet = true; },
  setInputBoxReturnValue: (value: any) => { inputBoxReturnValue = value; inputBoxExplicitlySet = true; },
  setActiveEditor: (editor: any) => { editorRef.current = editor; },
};
