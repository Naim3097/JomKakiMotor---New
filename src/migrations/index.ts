import * as migration_20261214_044843_initial from './20261214_044843_initial';
import * as migration_20261222_041937_editable_pages from './20261222_041937_editable_pages';

export const migrations = [
  {
    up: migration_20261214_044843_initial.up,
    down: migration_20261214_044843_initial.down,
    name: '20261214_044843_initial',
  },
  {
    up: migration_20261222_041937_editable_pages.up,
    down: migration_20261222_041937_editable_pages.down,
    name: '20261222_041937_editable_pages'
  },
];
