// Vercel function entry: hands every request to the same Fastify app as `server.ts`.
import { createApi } from '../dist/compose.js';

const { app } = createApi();

export default async function handler(request, response) {
  await app.ready();
  app.server.emit('request', request, response);
}
