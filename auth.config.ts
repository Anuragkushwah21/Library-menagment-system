// auth.config.ts
import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const pathname = request.nextUrl.pathname;
      
      const isAdminRoute = pathname.startsWith('/admin');
      
      if (isAdminRoute) {
        return isLoggedIn;
      }
      
      return true;
    },
  },
  providers: [],
};

export default authConfig;