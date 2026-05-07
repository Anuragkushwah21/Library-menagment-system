import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import authConfig from './auth.config';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,

  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          console.log('[AUTH] invalid credentials schema', parsed.error);
          return null;
        }

        const { email, password } = parsed.data;

        await dbConnect();

        const admin = await Admin.findOne({ email }); // no .lean()
        if (!admin) {
          console.log('[AUTH] admin not found:', email);
          return null;
        }

        // ✅ yahan ab isVerified check karo (OTP verify hone ke baad true hoga)
        if (!admin.isVerified) {
          console.log('[AUTH] email not verified');
          return null;
        }

        const isPasswordValid = await admin.comparePassword(password);
        if (!isPasswordValid) {
          console.log('[AUTH] invalid password');
          return null;
        }

        console.log('[AUTH] login success:', email);

        return {
          id: admin._id.toString(),
          email: admin.email,
          name: admin.name,
        };
      },
    }),
  ],

  session: { strategy: 'jwt' },
});