import { getServerSession } from 'next-auth';
import { authOptions } from './authOptions';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

/**
 * Middleware to protect API routes with authentication
 */
export async function withAuth(req: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return { error: { status: 401, message: 'Unauthorized' } };
  }
  
  return { user: { id: session.user.id, role: session.user.role } };
}

/**
 * Middleware to protect API routes with role-based access control
 * @param req Request object
 * @param roles Allowed roles
 */
export async function withRoleAuth(req: Request, roles: string[]) {
  const authResult = await withAuth(req);
  
  if ('error' in authResult) {
    return authResult;
  }
  
  const { user } = authResult;
  
  if (!roles.includes(user.role)) {
    return { error: { status: 403, message: 'Forbidden' } };
  }
  
  return { user };
}