import dotenv from 'dotenv';

dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  env: requireEnv('NODE_ENV', 'development'),
  port: parseInt(requireEnv('PORT', '3001'), 10),
  serviceName: 'ms-profile-management',

  mongo: {
    uri: requireEnv('MONGO_URI', 'mongodb://localhost:27017/profiles'),
  },

  jwt: {
    secret: requireEnv('JWT_SECRET', 'dev-jwt-secret-change-in-production'),
    expiresIn: requireEnv('JWT_EXPIRES_IN', '24h'),
    issuer: requireEnv('JWT_ISSUER', 'ms-profile-management'),
  },

  apiKeys: {
    key: requireEnv('API_KEY', 'dev-api-key'),
    secret: requireEnv('API_SECRET', 'dev-api-secret'),
  },

  rateLimit: {
    windowMs: parseInt(requireEnv('RATE_LIMIT_WINDOW_MS', '900000'), 10),
    max: parseInt(requireEnv('RATE_LIMIT_MAX', '100'), 10),
  },

  cors: {
    origins: requireEnv('CORS_ORIGINS', '*').split(','),
  },
} as const;
