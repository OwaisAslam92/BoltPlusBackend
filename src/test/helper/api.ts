import * as http from 'http';
import { agent as supertest } from 'supertest';

export const createApiAgent = (server: http.Server) => {
  const api = supertest(server);
  // set common header
  api.set({ boltsrc: 'api/test/0.1', device: 'test-device', session: 'test' });

  return api;
};
