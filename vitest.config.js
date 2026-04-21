"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("vitest/config");
exports.default = (0, config_1.defineConfig)({
    test: {
        globals: true,
        include: ['src/**/*.test.ts'],
        alias: [{ find: /^vscode$/, replacement: '<rootDir>/src/__mocks__/vscode.ts' }],
    },
});
//# sourceMappingURL=vitest.config.js.map