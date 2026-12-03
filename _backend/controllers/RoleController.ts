import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import { logActivityBeforeHandle, logActivityAfterHandle } from "@/internals/utils/activityLog";

const ROLE_READ_RULES = {
  'iam@hak-akses': ['read'],
  'kurikulum@role-akses': ['read'],
};

const ROLE_WRITE_RULES = {
  'iam@hak-akses': ['create', 'update'],
  'kurikulum@role-akses': ['create', 'update'],
};

const ROLE_DELETE_RULES = {
  'iam@hak-akses': ['delete'],
  'kurikulum@role-akses': ['delete'],
};

const RoleController = new Elysia()
  .use(LoadAuth)
  .group('/role', (group) => group.guard({}, (app) => {

    app.get('/', async ({ query }) => {
      return await db.auth.table('roles AS r')
        .select(
          'r.*',
          db.auth.raw('(SELECT COUNT(*) FROM user_roles WHERE user_roles.role_id = r.id AND user_roles.deleted_at IS NULL) as member_count')
        )
        .whereNull('r.deleted_at')
        .appendOrderBy('r.id', 'asc')
        .paginate(query, {
          searchableCols: ['r.name', 'r.code'],
          dateCols: ['r.created_at']
        });
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(ROLE_READ_RULES)) return be.abort(403);
      }
    });

    app.post('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, {
        name: { required: true },
        code: { required: true },
        permissions: {},
      });

      // Check unique code
      const existing = await db.auth.table('roles')
        .where('code', validated.code)
        .whereNull('deleted_at')
        .first();

      if (existing) {
        return be.abort(422, `Kode peran "${validated.code}" sudah digunakan.`);
      }

      const data = await db.auth.table('roles').create({
        ...validated,
      });

      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(ROLE_WRITE_RULES)) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ body, response }) => {
        const name = (response as any)?.data?.name || (body as any)?.name || 'peran baru';
        return {
          title: `Menambahkan peran ${name}`,
          jenisData: 'role',
          detailUrl: '/iam/hak-akses',
        };
      })
    });

    app.put('/:id', async ({ params, body }) => {
      const validated = be.validateRequest(body as any, {
        name: {},
        code: {},
        permissions: {},
      });

      if (validated.code) {
        // Check unique code excluding current record
        const existing = await db.auth.table('roles')
          .where('code', validated.code)
          .where('id', '!=', params.id)
          .whereNull('deleted_at')
          .first();

        if (existing) {
          return be.abort(422, `Kode peran "${validated.code}" sudah digunakan.`);
        }
      }

      await db.auth.table('roles')
        .where('id', params.id)
        .whereNull('deleted_at')
        .update(validated);

      return { message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(ROLE_WRITE_RULES)) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ params, body }) => {
        const r = await db.auth.table('roles').where('id', params.id).select('name').first();
        const name = r?.name || (body as any)?.name || 'peran';
        return {
          title: `Memperbarui peran ${name}`,
          jenisData: 'role',
          detailUrl: '/iam/hak-akses',
        };
      })
    });

    app.delete('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, { ids: { required: true } });
      await db.auth.table('roles')
        .whereIn('id', be.stringToArray(validated.ids))
        .where('is_system', false)
        .update({ deleted_at: new Date() });

      return { message: 'Berhasil menghapus data!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca(ROLE_DELETE_RULES)) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ body }) => {
          const ids = be.stringToArray(body?.ids);
          if (!ids.length) return;

          const targetRoles = await db.auth.table('roles')
            .whereIn('id', ids)
            .where('is_system', false)
            .whereNull('deleted_at')
            .select('name');

          if (!targetRoles.length) return;

          if (targetRoles.length === 1) {
            return {
              title: `Menghapus peran ${targetRoles[0].name}`,
              jenisData: 'role',
              detailUrl: '/iam/hak-akses',
            };
          }

          return {
            title: `Menghapus ${targetRoles.length} peran pada data role akses`,
            jenisData: 'role',
            detailUrl: '/iam/hak-akses',
          };
        })
      ]
    });

    // Assign users to role
    app.post('/user', async ({ body }) => {
      const validated = be.validateRequest(body as any, {
        role_id: { required: true },
        user_ids: { required: true }
      });
      const rows = be.stringToArray(validated.user_ids).map((userId) => ({
        role_id: Number(validated.role_id),
        user_id: Number(userId)
      }));
      await db.auth.table('user_roles').create(rows);
      return { message: 'Berhasil menambahkan pengguna!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(ROLE_WRITE_RULES)) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ body }) => {
        const roleId = Number((body as any)?.role_id);
        const userIds = be.stringToArray((body as any)?.user_ids);
        if (!roleId || !userIds.length) return;
        const role = await db.auth.table('roles').where('id', roleId).select('name').first();
        return {
          title: `Menugaskan ${userIds.length} pengguna ke peran ${role?.name || 'peran'}`,
          jenisData: 'role',
          detailUrl: '/iam/hak-akses',
        };
      })
    });

    // Unset users from role
    app.delete('/user', async ({ body }) => {
      const validated = be.validateRequest(body as any, {
        role_id: { required: true },
        user_ids: { required: true }
      });
      await db.auth.table('user_roles')
        .where('role_id', validated.role_id)
        .whereIn('user_id', be.stringToArray(validated.user_ids))
        .update({ deleted_at: new Date() });
      return { message: 'Berhasil menghapus penugasan pengguna!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca({
            'iam@hak-akses': ['create', 'update', 'delete'],
            'kurikulum@role-akses': ['create', 'update', 'delete'],
          })) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ body }) => {
          const roleId = Number(body?.role_id);
          const userIds = be.stringToArray(body?.user_ids);
          if (!roleId || !userIds.length) return;

          const role = await db.auth.table('roles').where('id', roleId).select('name').first();

          return {
            title: `Menghapus penugasan ${userIds.length} pengguna dari peran ${role?.name || 'peran'}`,
            jenisData: 'role',
            detailUrl: '/iam/hak-akses',
          };
        })
      ]
    });

    return app;
  }));

export default RoleController;
