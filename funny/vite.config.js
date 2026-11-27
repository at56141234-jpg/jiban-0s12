import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: './',
  publicDir: 'assets',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        team: resolve(__dirname, 'team.html'),
        services: resolve(__dirname, 'services.html'),
        serviceDetail: resolve(__dirname, 'service-detail.html'),
        portfolio: resolve(__dirname, 'portfolio.html'),
        reviews: resolve(__dirname, 'reviews.html'),
        packages: resolve(__dirname, 'packages.html'),
        inquiry: resolve(__dirname, 'inquiry.html'),
        adminLogin: resolve(__dirname, 'admin/login.html'),
        adminDashboard: resolve(__dirname, 'admin/index.html'),
        adminCrm: resolve(__dirname, 'admin/crm.html'),
        adminContent: resolve(__dirname, 'admin/content.html'),
        adminLiveEditor: resolve(__dirname, 'admin/live-editor.html'),
        adminMedia: resolve(__dirname, 'admin/media.html'),
        adminFinance: resolve(__dirname, 'admin/finance.html'),
      }
    }
  },
  server: {
    host: true,
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
