import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    watch: { ignored: ['**/artifacts/**', '**/node-compile-cache/**'] },
  },
  preview: {
    host: 'localhost',
    port: 4173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/color.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/typography.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/spacing.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/radius.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/shadow.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/layout.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/foundation/iconography.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/button.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/badge.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/tab.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/search.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/section-card.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/table.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/pagination.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/progress-bar.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/input-field.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/quantity-stepper.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/callout.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/bin-picker.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/stock-box.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/shelf-bin-card.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/shipment-card.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/chart.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/date-range.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/warehouse-switcher.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/warehouse-list-card.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/map.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/auth.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/sidebar.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/top-navigation.html', import.meta.url)),
        fileURLToPath(new URL('./designsystem/components/dropdown.html', import.meta.url)),
      ],
    },
  },
  test: {
    environment: 'jsdom',
  },
})
