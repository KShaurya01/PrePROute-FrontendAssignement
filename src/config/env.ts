function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  apiBaseUrl: import.meta.env.DEV ? '/api' : requireEnv('VITE_API_BASE_URL'),
  demoUserId: import.meta.env.VITE_DEMO_USER_ID ?? '',
  demoPassword: import.meta.env.VITE_DEMO_PASSWORD ?? '',
}
