import type { Knex } from "knex";

const tableName = 'entities';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('name');
    table.string('tagline').nullable();
    table.string('logo').nullable();
    table.string('regional_logo').nullable();
    table.string('government_name').nullable();
    table.string('agency_name').nullable();
    table.text('address').nullable();
    table.string('city').nullable();
    table.string('province').nullable();
    table.string('postal_code').nullable();
    table.string('phone').nullable();
    table.string('email').nullable();
    table.string('website').nullable();
    table.string('primary_color').nullable();
    table.string('secondary_color').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('DROP TABLE IF EXISTS "entities" CASCADE');
}
