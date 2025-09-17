export function validateAdminAuth(headers) {
  const authHeader = headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return false;
  }

  const credentials = atob(authHeader.split(' ')[1]);
  const [username, password] = credentials.split(':');

  return username === 'GCU.SOCIETIES' && password === '29678292';
}
