import { Elysia } from 'elysia';
import { extname } from 'path';
import be from '@/externals/utils/be';
import { registerHandleError, registerOverrideHttpMethod } from '@/externals/utils/elysia';
import EntityController from './controllers/EntityController';
import RoleController from './controllers/RoleController';
import UserController from './controllers/UserController';
import UserTypeController from './controllers/UserTypeController';

const ASSET_MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
};

/**
 * Instance server
 */
const server = new Elysia({ prefix: '/iam/api' });

/**
 * Register middleware & error handler
 */
registerHandleError(server);
registerOverrideHttpMethod(server);

/**
 * Register routes
 */
server.get('/storage/*', async ({ params, set }) => {
  const path = `storage/${params['*']}`;
  if (be.checkExistFile(path)) {
    const contentType = ASSET_MIME_TYPES[extname(path).toLowerCase()];
    if (contentType) {
      return new Response(be.readFile(path), {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }
    return be.readFile(path);
  }
  set.status = 404;
  return 'Asset not found!';
});

server
  .use(EntityController)
  .use(RoleController)
  .use(UserController)
  .use(UserTypeController);

export default server;
