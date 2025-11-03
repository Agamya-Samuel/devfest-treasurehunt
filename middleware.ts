// middleware.ts
export { default } from 'next-auth/middleware';

export const config = {
  matcher: [
    '/admin/:path*',
    '/qr/:path*',
    '/api/admin/:path*',
    '/api/submissions/:path*'
  ]
};