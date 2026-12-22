import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

// The live site signs in on unihub.ge only. AUTH_URL wins over the older
// NEXTAUTH_URL value in Vercel. Previews and local runs keep their own address.
if (process.env.VERCEL_ENV === 'production') {
  process.env.AUTH_URL = 'https://unihub.ge';
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: '/',
  },
  callbacks: {
    signIn({ profile }) {
      if (profile?.email?.endsWith('@agruni.edu.ge')) return true;
      return false;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
