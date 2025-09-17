import { NextResponse } from 'next/server';

export function middleware(request) {
  // Only apply to /admin and write operations on /api/societies
  const path = request.nextUrl.pathname;
  console.log('Middleware checking path:', path);
  
  // Skip authentication for GET requests to /api/societies
  if (path.startsWith('/api/societies') && request.method === 'GET') {
    return NextResponse.next();
  }
  
  // Apply auth for admin routes and API write operations
  if (path.startsWith('/admin') || path.startsWith('/api/societies')) {
    // Get the Authorization header
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Basic ')) {
      return new NextResponse(null, {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="GCU Societies Admin"'
        }
      });
    }

    // Get the credentials
    const credentials = atob(authHeader.split(' ')[1]);
    const [username, password] = credentials.split(':');

    // Check credentials
    if (username !== 'GCU.SOCIETIES' || password !== '29678292') {
      return new NextResponse(null, {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="GCU Societies Admin"'
        }
      });
    }
  }

  return NextResponse.next();
}

// Configure middleware to only run on admin routes and their API routes
export const config = {
  matcher: [
    // Match all admin routes including the /admin base path
    '/admin',
    '/admin/(.*)',
    // Match all society API routes
    '/api/societies',
    '/api/societies/(.*)'
  ]
};
