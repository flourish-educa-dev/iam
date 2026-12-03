import type { Knex } from "knex";

const tableName = 'user_types';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('name').unique();
    table.jsonb('sections');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('DROP TABLE IF EXISTS "user_types" CASCADE');
}
