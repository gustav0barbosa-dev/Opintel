export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  apiDocsUrl: import.meta.env.VITE_API_DOCS_URL ?? 'http://localhost:8080/swagger-ui.html',
  appName: import.meta.env.VITE_APP_NAME ?? 'OpIntel',
  mode: import.meta.env.MODE,
};
