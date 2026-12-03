import type { Knex } from "knex";

const tableName = 'tokens';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.integer('user_id'); // user currently used
    table.string('device').nullable(); // device type currently used
    table.timestamp('last_used_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.integer('impersonate_user_id').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable(tableName);
}
