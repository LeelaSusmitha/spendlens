import 'dotenv/config';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';

const env = parseEnv();
const app = createApp({
  clientOrigin: env.CLIENT_ORIGIN,
  groqApiKey: env.GROQ_API_KEY,
  supabaseUrl: env.SUPABASE_URL,
  supabaseSecretKey: env.SUPABASE_SECRET_KEY,
});

app.listen(env.PORT, () => {
  console.log(`SpendLens API listening on http://localhost:${env.PORT}`);
});
