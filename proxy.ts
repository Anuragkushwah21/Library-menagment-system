// proxy.ts
import { auth } from './auth';

export const proxy = auth((req) => {
  // uses callbacks.authorized from auth.config.ts
});