module.exports = {
  apps: [
    {
      name: 'profanity-chatbot',
      script: '.next/standalone/server.js',
      env: {
        PORT: 3000,
        OLLAMA_BASE_URL: 'http://localhost:11434',
        OLLAMA_MODEL: 'gemma3:4b',
        OLLAMA_VISION_MODEL: 'gemma3:4b',
        NODE_ENV: 'production',
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
      watch: false,
    },
  ],
};
