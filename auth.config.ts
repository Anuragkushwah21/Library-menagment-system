// auth.config.ts
import type { NextAuthConfig } from 'next-auth';

const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;

      // safe: request ya pathname undefined ho sakta hai
      const pathname = request?.pathname || '';

      const isAdminRoute = pathname.startsWith('/admin');

      if (isAdminRoute) {
        return isLoggedIn;
      }

      return true;
    },
  },
  providers: [], // filled in auth.ts
} satisfies NextAuthConfig;

export default authConfig;