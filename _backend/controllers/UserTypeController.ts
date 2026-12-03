import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { guardedAuth } from "@/externals/utils/elysia";
import { LoadAuth } from "@/internals/utils/elysia";

const USER_TYPE_WRITE_RULES = {
  'iam@jenis-pengguna': ['create', 'update'],
  'kurikulum@role-akses': ['create', 'update'],
};

const USER_TYPE_DELETE_RULES = {
  'iam@jenis-pengguna': ['delete'],
  'kurikulum@role-akses': ['delete'],
};

const UserTypeController = new Elysia()
  .use(LoadAuth)
  .group('/user-type', (group) => group.guard({ beforeHandle: guardedAuth }, (app) => {
    app.get('/', ({ query }) =>
      db.auth.table('user_types AS ut')
        .leftJoin('users AS u', function () {
          this.on('u.user_type', '=', 'ut.name').andOnNull('u.deleted_at');
        })
        .whereNull('ut.deleted_at')
        .select('ut.id', 'ut.name', 'ut.sections', db.auth.raw('COUNT(u.id) AS count_user'))
        .groupBy('ut.id', 'ut.name', 'ut.sections')
        .orderBy('ut.id', 'asc')
        .paginate(query, { searchableCols: ['ut.name'], dateCols: ['ut.created_at'] })
    );

    app.post('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, {
        name: { required: true },
        sections: {}
      });
      const data = await db.auth.table('user_types').create(validated);
      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(USER_TYPE_WRITE_RULES)) return be.abort(403);
      }
    });

    app.patch('/:id', async ({ params, body }) => {
      const validated = be.validateRequest(body as any, {
        name: { required: true },
        sections: {}
      });
      const data = await db.auth.table('user_types').where('id', params.id).firstOrFail();
      await data.update(validated);
      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(USER_TYPE_WRITE_RULES)) return be.abort(403);
      }
    });

    app.delete('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, { ids: { required: true } });
      await db.auth.table('user_types').whereIn('id', be.stringToArray(validated.ids)).delete();
      return { message: 'Berhasil menghapus data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(USER_TYPE_DELETE_RULES)) return be.abort(403);
      }
    });

    return app;
  }));

export default UserTypeController;
