// Mock for vscode module
let quickPickReturnValue: Array<{ label: string; description?: string }> | null = null;
let quickPickCallCount = 0;

let inputBoxReturnValue: string | null = null;
let inputBoxCallCount = 0;

const mockTextEditCalls: Array<{ type: string; range?: any; text?: string; position?: any }> = [];

const mockWindow = {
  showQuickPick: async (items: Array<{ label: string; description?: string }>) => {
    quickPickCallCount++;
    if (quickPickReturnValue !== null) {
      return quickPickReturnValue;
    }
    return items[quickPickCallCount - 1] ?? items[0] ?? null;
  },
  showInputBox: async () => {
    inputBoxCallCount++;
    if (inputBoxReturnValue !== null) {
      return inputBoxReturnValue;
    }
    return undefined;
  },
  showErrorMessage: async () => {},
  showInformationMessage: async () => {},
  activeTextEditor: {
    document: {
      getText: () => '128kB',
    },
    selection: {
      isEmpty: false,
      active: { line: 0, character: 0 },
    },
    edit: async (callback: (edit: any) => void) => {
      const mockEdit = {
        replace: (range: any, text: string) => {
          mockTextEditCalls.push({ type: 'replace', range, text });
        },
        insert: (position: any, text: string) => {
          mockTextEditCalls.push({ type: 'insert', position, text });
        },
      };
      callback(mockEdit);
      return true;
    },
  },
};

export const registerCommand = (name: string, callback: any) => ({
  dispose: () => {},
});

export const window = mockWindow;

export const getQuickPickCallCount = () => quickPickCallCount;
export const getInputBoxCallCount = () => inputBoxCallCount;
export const getTextEditCalls = () => mockTextEditCalls;
export const resetMocks = () => {
  quickPickCallCount = 0;
  inputBoxCallCount = 0;
  mockTextEditCalls.length = 0;
};
export const setQuickPickReturnValue = (value: any) => { quickPickReturnValue = value; };
export const setInputBoxReturnValue = (value: any) => { inputBoxReturnValue = value; };
