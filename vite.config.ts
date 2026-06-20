/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/enigma/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/**/*.css',
        'src/components/edges/**',
        'src/components/nodes/AgentNode.tsx',
        'src/components/nodes/ChatNode.tsx',
        'src/components/nodes/ToolNode.tsx',
        'src/components/canvas/FlowCanvas.tsx',
        'src/components/header/Header.tsx',
        'src/components/sidebar/NodePalette.tsx',
        'src/components/inspector/NodeInspector.tsx',
        'src/components/settings/SettingsPanel.tsx',
        'src/components/settings/ModelLoadBanner.tsx',
        'src/components/debugger/DebugTerminal.tsx',
        'src/components/onboarding/WelcomeBanner.tsx',
        'src/components/guide/**',
        'src/App.tsx',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
})
