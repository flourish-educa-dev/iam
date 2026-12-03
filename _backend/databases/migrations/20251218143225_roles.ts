import type { Knex } from "knex";

const tableName = 'roles';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('name');
    table.string('code');
    table.boolean('is_system').defaultTo(false);
    table.jsonb('permissions');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('DROP TABLE IF EXISTS "roles" CASCADE');
}
