import { signOut } from 'next-auth/react';

export async function GET() {
  // This is a placeholder for the signout route
  // In a real implementation, you would use NextAuth's signOut function
  return new Response('Sign out endpoint', { status: 200 });
}