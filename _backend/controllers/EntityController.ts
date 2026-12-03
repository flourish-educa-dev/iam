import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import { logActivityBeforeHandle, logActivityAfterHandle } from "@/internals/utils/activityLog";

const EntityController = new Elysia()
  .use(LoadAuth)
  .group('/entities', (group) => group.guard({}, (app) => {

    // Get school profile / entities
    app.get('/', async ({ query }) => {
      return await db.auth.table('entities')
        .whereNull('deleted_at')
        .paginate(query, {
          searchableCols: ['name', 'tagline', 'government_name', 'agency_name', 'address'],
          dateCols: ['created_at']
        });
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({
          'iam@hak-akses': ['read'],
          'kurikulum@role-akses': ['read'],
          'kurikulum@predikat-nilai': ['read'],
          'kurikulum@siswa': ['read'],
          'kurikulum@guru-pegawai': ['read'],
          'kurikulum@kelas': ['read'],
          'kurikulum@mata-pelajaran': ['read']
        })) return be.abort(403);
      }
    });

    // Create entity (if needed)
    app.post('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, {
        name: { required: true },
        tagline: {},
        logo: {},
        regional_logo: {},
        government_name: {},
        agency_name: {},
        address: {},
        city: {},
        province: {},
        postal_code: {},
        phone: {},
        email: {},
        website: {},
        primary_color: {},
        secondary_color: {}
      });

      const data = await db.auth.table('entities').create(validated);
      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'iam@hak-akses': ['create', 'update'], 'kurikulum@role-akses': ['create', 'update'] })) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ body, response }) => {
        const name = (response as any)?.data?.name || (body as any)?.name || 'lembaga baru';
        return {
          title: `Menambahkan lembaga ${name}`,
          jenisData: 'lembaga',
          detailUrl: '/iam',
        };
      })
    });

    // Update school profile
    app.put('/:id', async ({ params, body }) => {
      const targetId = Number(params.id);
      const validated = be.validateRequest(body as any, {
        name: {},
        tagline: {},
        logo: {},
        regional_logo: {},
        government_name: {},
        agency_name: {},
        address: {},
        city: {},
        province: {},
        postal_code: {},
        phone: {},
        email: {},
        website: {},
        primary_color: {},
        secondary_color: {}
      });

      if (validated.logo instanceof File) {
        const ext = validated.logo.name?.split('.')?.pop() || 'png';
        const pathLogo = `/entity/${targetId}/logo/${targetId}_logo_${Date.now()}.${ext}`;
        be.writeFile(Buffer.from(await validated.logo.arrayBuffer()), pathLogo);
        validated.logo = `/iam/api/storage${pathLogo}`;
      } else if (typeof validated.logo !== 'string') {
        delete validated.logo;
      }

      if (validated.regional_logo instanceof File) {
        const ext = validated.regional_logo.name?.split('.')?.pop() || 'png';
        const pathRegionalLogo = `/entity/${targetId}/regional_logo/${targetId}_regional_logo_${Date.now()}.${ext}`;
        be.writeFile(Buffer.from(await validated.regional_logo.arrayBuffer()), pathRegionalLogo);
        validated.regional_logo = `/iam/api/storage${pathRegionalLogo}`;
      } else if (typeof validated.regional_logo !== 'string') {
        delete validated.regional_logo;
      }

      await db.auth.table('entities')
        .where('id', targetId)
        .whereNull('deleted_at')
        .update(validated);

      return {
        data: await db.auth.table('entities').where('id', targetId).first(),
        message: 'Berhasil menyimpan data!'
      };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'iam@hak-akses': ['create', 'update'], 'kurikulum@role-akses': ['create', 'update'] })) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ params, body }) => {
        const ent = await db.auth.table('entities').where('id', params.id).select('name').first();
        const name = (body as any)?.name || ent?.name || 'lembaga';
        return {
          title: `Memperbarui profil lembaga / sekolah ${name}`,
          jenisData: 'lembaga',
          detailUrl: '/iam',
        };
      })
    });

    // Delete entity
    app.delete('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, { ids: { required: true } });
      await db.auth.table('entities')
        .whereIn('id', be.stringToArray(validated.ids))
        .update({ deleted_at: new Date() });
      return { message: 'Berhasil menghapus data!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca({ 'iam@hak-akses': ['delete'], 'kurikulum@role-akses': ['delete'] })) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ body }) => {
          const ids = be.stringToArray(body?.ids);
          if (!ids.length) return;

          const targetEntities = await db.auth.table('entities')
            .whereIn('id', ids)
            .whereNull('deleted_at')
            .select('name');

          if (!targetEntities.length) return;

          if (targetEntities.length === 1) {
            return {
              title: `Menghapus lembaga ${targetEntities[0].name}`,
              jenisData: 'lembaga',
              detailUrl: '/iam',
            };
          }

          return {
            title: `Menghapus ${targetEntities.length} lembaga`,
            jenisData: 'lembaga',
            detailUrl: '/iam',
          };
        })
      ]
    });

    return app;
  }));

export default EntityController;
