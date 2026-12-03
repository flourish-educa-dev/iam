import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import dayjs from "dayjs";
import 'dayjs/locale/id';
import bcrypt from "bcryptjs";
import { logActivityBeforeHandle, logActivityAfterHandle } from "@/internals/utils/activityLog";

function normalizeFilterIds(filters: any): any {
  const fixCol = (arr: any[]): any[] => {
    if (!Array.isArray(arr)) return arr;
    if (arr.length >= 3 && arr[0] === 'id') return ['u.id', arr[1], arr[2]];
    return arr.map((item) => (Array.isArray(item) ? fixCol(item) : item));
  };

  if (typeof filters === 'string') {
    try {
      return fixCol(JSON.parse(filters));
    } catch {
      return filters;
    }
  }
  if (Array.isArray(filters)) {
    return filters.map((f: any) => (Array.isArray(f) && f[0] === 'id' ? ['u.id', f[1], f[2]] : f));
  }
  return filters;
}

function sanitizeSorting(val: any): string[] {
  if (!val) return [];
  const parsedList = typeof val === 'string' ? (() => {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return val.split(',');
    }
  })() : Array.isArray(val) ? val : [val];

  const allowedColumns: Record<string, string> = {
    'id': 'u.id',
    'u.id': 'u.id',
    'name': 'u.name',
    'u.name': 'u.name',
    'username': 'u.username',
    'u.username': 'u.username',
    'uuid': 'u.uuid',
    'u.uuid': 'u.uuid',
    'user_type': 'u.user_type',
    'u.user_type': 'u.user_type',
    'created_at': 'u.created_at',
    'u.created_at': 'u.created_at',
  };

  const cleanList: string[] = [];
  for (const item of parsedList) {
    if (typeof item !== 'string') continue;
    const isDesc = item.startsWith('-');
    const mappedCol = allowedColumns[item.replace(/^-/, '').trim()];
    if (mappedCol) {
      cleanList.push(isDesc ? `-${mappedCol}` : mappedCol);
    }
  }
  return cleanList;
}

async function getUser({
  with_roles,
  user_types,
  statuses,
  gender,
  role_ids,
  not_in_role_ids,
  force_user_id,
  ...params
}: Record<string, any>) {
  let qb = db.auth.table('users AS u')
    .whereNull('u.deleted_at');

  if (force_user_id) qb = qb.where('u.id', Number(force_user_id));

  const targetRoles = be.stringToArray(user_types);
  if (targetRoles.length) qb = qb.whereIn('u.user_type', targetRoles);

  const roleIds = be.stringToArray(role_ids);
  if (roleIds.length) {
    qb = qb.whereIn('u.id', db.auth.table('user_roles')
      .select('user_id')
      .whereIn('role_id', roleIds)
      .whereNull('deleted_at')
    );
  }

  const notInRoleIds = be.stringToArray(not_in_role_ids);
  if (notInRoleIds.length) {
    qb = qb.whereNotIn('u.id', db.auth.table('user_roles')
      .select('user_id')
      .whereIn('role_id', notInRoleIds)
      .whereNull('deleted_at')
    );
  }

  const statusList = be.stringToArray(statuses);
  if (statusList.length) {
    qb = qb.where((builder) => {
      statusList.forEach((s) => {
        if (s === 'active') {
          builder.orWhereNull('u.blocked_at');
        } else if (s === 'blocked' || s === 'inactive') {
          builder.orWhereNotNull('u.blocked_at');
        } else {
          builder.orWhere('u.others', 'LIKE', `%${s}%`);
        }
      });
    });
  }

  const genderList = be.stringToArray(gender);
  if (genderList.length) {
    qb = qb.where((builder) => {
      genderList.forEach((g: string) => {
        const val = String(g).toLowerCase().trim();
        if (val.includes('laki') || val === 'l') {
          builder.orWhereRaw("LOWER(COALESCE(u.others->>'gender', '')) IN ('laki-laki', 'l')");
        } else if (val.includes('perempuan') || val === 'p') {
          builder.orWhereRaw("LOWER(COALESCE(u.others->>'gender', '')) IN ('perempuan', 'p')");
        } else {
          builder.orWhereRaw("LOWER(COALESCE(u.others->>'gender', '')) = ?", [val]);
        }
      });
    });
  }

  if (params.filters) {
    params.filters = normalizeFilterIds(params.filters);
  }

  if (params.sortings) {
    params.sortings = sanitizeSorting(params.sortings);
  }

  const result = await qb.paginate(params, {
    searchableCols: ['u.name', 'u.username', 'u.uuid'],
    dateCols: ['u.created_at']
  });

  let userRoles: any[] = [];
  if (Number(with_roles) && result.data?.length) {
    const userIds = result.data.map((u: any) => u.id);
    userRoles = await db.auth.table('user_roles AS ur')
      .join('roles AS r', 'r.id', 'ur.role_id')
      .whereIn('ur.user_id', userIds)
      .whereNull('ur.deleted_at')
      .whereNull('r.deleted_at')
      .select('ur.user_id', 'r.id AS role_id', 'r.name AS role_name', 'r.code AS role_code');
  }

  result.data = (result.data || []).map((u: any) => {
    u.created_at = dayjs(u.created_at).locale('id').format('dddd, D MMMM YYYY');
    const others = typeof u.others === 'object' && u.others ? u.others : {};
    u.status = others?.status || u.status || 'PNS';
    u.nisn = others?.nisn || u.uuid || '';
    u.nip = others?.nip || u.uuid || '';
    delete u.password;

    if (Number(with_roles) && userRoles.length) {
      u.roles = userRoles.filter((ur: any) => ur.user_id === u.id).map((ur: any) => ({
        id: ur.role_id,
        name: ur.role_name,
        code: ur.role_code
      }));
      u.role_ids = u.roles.map((r: any) => r.id);
    }

    return u;
  });

  return result;
}

async function syncUserRolesByIds(userId: number, rawRoleIds: any) {
  const ids = be.stringToArray(rawRoleIds).map((id) => Number(id)).filter((id) => !Number.isNaN(id) && id > 0);
  if (!ids.length) return;

  await db.auth.table('user_roles').where('user_id', userId).delete();
  await db.auth.table('user_roles').insert(ids.map((role_id) => ({ user_id: userId, role_id })));
}

async function syncUserRoles(userId: number | string, roleCodesString?: string) {
  if (typeof roleCodesString !== 'string') return;
  const codes = roleCodesString.trim().split(/;|,/).map((c) => c.trim()).filter(Boolean);
  if (!codes.length) return;

  const matchedRoles = await db.auth.table('roles')
    .where((b: any) => {
      b.whereIn('code', codes).orWhereIn('name', codes);
    })
    .whereNull('deleted_at')
    .select('id');

  if (matchedRoles.length) {
    await db.auth.table('user_roles').where('user_id', Number(userId)).delete();
    await db.auth.table('user_roles').insert(matchedRoles.map((r: any) => ({
      user_id: Number(userId),
      role_id: r.id
    })));
  }
}

async function savingUser(body: any, user?: any) {
  if (!body) return {};
  const nestedBody = be.objectFlatToNested(body);
  const rawRoleCodes = nestedBody.role_codes || body.role_codes;
  const rawRoleIds = nestedBody.role_ids ?? body.role_ids;
  delete nestedBody.role_codes;
  delete nestedBody.role_ids;

  if (!nestedBody.uuid) {
    if (nestedBody.nisn) nestedBody.uuid = nestedBody.nisn;
    else if (nestedBody.nip) nestedBody.uuid = nestedBody.nip;
    else if (nestedBody.username) nestedBody.uuid = nestedBody.username;
  }
  if (!nestedBody.others) {
    nestedBody.others = {};
  }

  const validated = be.validateRequest(nestedBody, {
    name: { required: !user },
    username: { required: !user },
    uuid: { required: !user },
    user_type: { required: !user },
    others: {},
    password: {},
    avatar: {},
    blocked_at: {},
  });

  if (validated?.username) {
    const existingUsername = await db.auth.table('users')
      .where('username', validated.username)
      .whereNull('deleted_at')
      .modify((qb) => {
        if (user?.id) qb.whereNot('id', user.id);
      })
      .first();
    if (existingUsername) {
      be.abort(422, `Username "${validated.username}" sudah digunakan!`, {
        username: [`Username "${validated.username}" sudah digunakan!`]
      });
    }
  }

  if (validated?.password) {
    validated.password = await bcrypt.hash(validated.password, 10);
  } else if (!user) {
    validated.password = await bcrypt.hash('password', 10);
  } else {
    delete validated.password;
  }

  const existingOthers: Record<string, any> =
    user?.others && typeof user.others === 'object' ? { ...user.others } : {};

  let pendingAvatarFile: File | null = null;
  if (validated?.avatar instanceof File) {
    if (validated.avatar.size > 0 && validated.avatar.name) {
      pendingAvatarFile = validated.avatar;
    }
    delete validated.avatar;
  } else if (!validated?.avatar) {
    delete validated.avatar;
  }

  const pendingOthersFiles: Record<string, File> = {};
  const currentOthers: Record<string, any> = { ...existingOthers };

  if (validated?.others && typeof validated.others === 'object') {
    for (const [fieldName, value] of Object.entries(validated.others)) {
      if (value instanceof File) {
        if (value.size > 0 && value.name) {
          pendingOthersFiles[fieldName] = value;
        } else if (existingOthers[fieldName] !== undefined) {
          currentOthers[fieldName] = existingOthers[fieldName];
        } else {
          delete currentOthers[fieldName];
        }
      } else if (value !== undefined) {
        currentOthers[fieldName] = value;
      }
    }
    validated.others = currentOthers;
  } else if (!validated?.others) {
    if (user) delete validated.others;
    else validated.others = currentOthers;
  }

  const resultUser = user
    ? await user.update(validated)
    : await db.auth.table('users').create(validated);

  const rawId = user?.id ?? (resultUser as any)?.id ?? (Array.isArray(resultUser) ? resultUser[0]?.id : undefined) ?? resultUser;
  const targetUserId = rawId ? Number(rawId) : undefined;

  const postUpdates: Record<string, any> = {};

  if (pendingAvatarFile && targetUserId) {
    const ext = pendingAvatarFile.name.split('.').pop() || 'png';
    const pathAvatar = `/user/${targetUserId}/avatar/${targetUserId}_avatar_${Date.now()}.${ext}`;
    be.writeFile(Buffer.from(await pendingAvatarFile.arrayBuffer()), pathAvatar);
    postUpdates.avatar = `/iam/api/storage${pathAvatar}`;
  }

  if (Object.keys(pendingOthersFiles).length > 0 && targetUserId) {
    for (const [fieldName, file] of Object.entries(pendingOthersFiles)) {
      const ext = file.name.split('.').pop() || 'png';
      const pathAttachment = `/user/${targetUserId}/attachment-profile/${targetUserId}_${fieldName}_${Date.now()}.${ext}`;
      be.writeFile(Buffer.from(await file.arrayBuffer()), pathAttachment);
      currentOthers[fieldName] = `/iam/api/storage${pathAttachment}`;
    }
    postUpdates.others = currentOthers;
  }

  if (Object.keys(postUpdates).length > 0 && targetUserId) {
    await db.auth.table('users').where('id', targetUserId).update(postUpdates);
    if (resultUser && typeof resultUser === 'object') {
      Object.assign(resultUser, postUpdates);
    }
  }

  if (resultUser && typeof resultUser === 'object' && targetUserId && !resultUser.id) {
    resultUser.id = targetUserId;
  }

  if (targetUserId && !user) {
    if (rawRoleIds) {
      await syncUserRolesByIds(targetUserId, rawRoleIds);
    } else if (rawRoleCodes) {
      await syncUserRoles(targetUserId, rawRoleCodes);
    } else {
      const defaultRole = await db.auth.table('roles')
        .where('name', validated.user_type || 'Siswa')
        .orWhere('code', `kurikulum|${(validated.user_type || 'siswa').toLowerCase()}`)
        .first();
      if (defaultRole) {
        await db.auth.table('user_roles').create({
          user_id: targetUserId,
          role_id: defaultRole.id,
        });
      }
    }
  } else if (targetUserId) {
    if (rawRoleIds) await syncUserRolesByIds(targetUserId, rawRoleIds);
    else if (rawRoleCodes) await syncUserRoles(targetUserId, rawRoleCodes);
  }

  return resultUser;
}

const USER_READ_RULES = {
  'iam@pengguna': ['read'],
  'iam@hak-akses': ['read', 'create', 'update'],
  'kurikulum@siswa': ['read'],
  'kurikulum@guru-pegawai': ['read'],
  'kurikulum@kelas': ['read', 'create', 'update'],
  'kurikulum@ekstrakurikuler': ['read', 'create', 'update'],
  'kurikulum@mata-pelajaran': ['read', 'create', 'update'],
  'kurikulum@role-akses': ['read', 'create', 'update'],
  'konseling@siswa': ['read'],
};

const USER_WRITE_RULES = {
  'iam@pengguna': ['create', 'update'],
  'kurikulum@siswa': ['create', 'update'],
  'kurikulum@guru-pegawai': ['create', 'update'],
};

const USER_DELETE_RULES = {
  'iam@pengguna': ['delete'],
  'kurikulum@siswa': ['delete'],
  'kurikulum@guru-pegawai': ['delete'],
};

const isSelfUserQuery = (query: any, authUserId?: number | string) => {
  if (!authUserId || !query?.filters) return false;
  try {
    const parsed = typeof query.filters === 'string' ? JSON.parse(query.filters) : query.filters;
    return (
      Array.isArray(parsed) &&
      (parsed[0] === 'id' || parsed[0] === 'u.id') &&
      parsed[1] === '=' &&
      Number(parsed[2]) === Number(authUserId)
    );
  } catch {
    return false;
  }
};

const UserController = new Elysia()
  .use(LoadAuth)
  .group('/user', (group) => (group.guard({}, (app) => {
    app.get('/', async ({ query, auth, ca }) => await getUser({
      force_user_id: ca(USER_READ_RULES) ? undefined : auth.user?.id,
      ...query
    }), {
      beforeHandle: ({ auth, ca, query }) => {
        if (!auth?.user) return be.abort(401);
        if (ca(USER_READ_RULES)) return;
        if (!isSelfUserQuery(query, auth.user?.id)) return be.abort(403);
      }
    });

    app.post('/', async ({ body }) => {
      const data = await savingUser(body);
      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(USER_WRITE_RULES)) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ body, response }) => {
        const name = (body as any)?.name || (response as any)?.data?.name || 'pengguna';
        return {
          title: `Menambahkan pengguna ${name}`,
          jenisData: 'pengguna',
          detailUrl: '/iam/pengguna',
        };
      })
    });

    app.put('/:id', async ({ params, body }) => {
      const user = await db.auth.table('users')
        .where('id', params.id)
        .firstOrFail();
      const data = await savingUser(body, user);
      return { data, message: 'Berhasil menyimpan data!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca(USER_WRITE_RULES)) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ body, params }) => {
        const target = await db.auth.table('users').where('id', params.id).select('name').first();
        const name = target?.name || (body as any)?.name || 'pengguna';
        return {
          title: `Memperbarui data pengguna ${name}`,
          jenisData: 'pengguna',
          detailUrl: `/iam/pengguna/${params.id}`,
        };
      })
    });

    app.delete('/', async ({ body }) => {
      const validated = be.validateRequest(body as any, { ids: { required: true } });
      await db.auth.table('users')
        .whereIn('id', be.stringToArray(validated.ids))
        .delete();
      return { message: 'Berhasil menghapus data!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca(USER_DELETE_RULES)) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ body }) => {
          const ids = be.stringToArray(body?.ids);
          if (!ids.length) return;

          const targetUsers = await db.auth.table('users')
            .whereIn('id', ids)
            .select('name');

          if (!targetUsers.length) return;

          return {
            title: targetUsers.length === 1
              ? `Menghapus pengguna ${targetUsers[0].name}`
              : `Menghapus ${targetUsers.length} pengguna`,
            jenisData: 'pengguna',
            detailUrl: '/iam/pengguna',
          };
        })
      ]
    });

    return app;
  })));

export default UserController;
