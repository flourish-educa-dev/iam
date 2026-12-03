import type { Knex } from "knex";

const tableName = 'user_roles';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().index().references('id').inTable('users').onUpdate('CASCADE').onDelete('CASCADE');
    table.integer('role_id').unsigned().index().references('id').inTable('roles').onUpdate('CASCADE').onDelete('CASCADE');
    // table.jsonb('permissions'); // <- future: custom permissions per user
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable(tableName);
}
