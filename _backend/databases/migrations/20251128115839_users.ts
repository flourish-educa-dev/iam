import type { Knex } from "knex";

const tableName = 'users';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('username').index().unique();
    table.string('uuid').index().unique();
    table.string('name');
    table.string('avatar');
    table.string('signature_path'); // path gambar tanda tangan
    table.string('user_type'); // [Siswa, Orang Tua, Guru, Umum]
    table.text('password');
    table.jsonb('others'); // Dynamic field
    table.boolean('is_initiator'); // For access to control panel
    table.timestamp('blocked_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('DROP TABLE IF EXISTS "users" CASCADE');
}
