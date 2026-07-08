const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoose: {
    url: process.env.MONGODB_URI,
    options: {}
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-jwt-secret-key-change-in-prod',
    accessExpirationMinutes: process.env.JWT_ACCESS_EXPIRATION_MINUTES || '7d'
  },
  // Separate DB name (optional)
  dbName: process.env.DB_NAME || 'task_management',
  groq: {
    // Read up to three Groq API keys from separate env variables
    apiKeys: [process.env.GROQ_API_KEY_1, process.env.GROQ_API_KEY_2, process.env.GROQ_API_KEY_3]
      .filter(k => k && k.trim()),
    // Default model (choose a currently supported one)
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
  }
};
