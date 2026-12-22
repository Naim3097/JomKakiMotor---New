import * as migration_20261214_044843_initial from './20261214_044843_initial';
import * as migration_20261222_041937_editable_pages from './20261222_041937_editable_pages';
import * as migration_20261222_045528_branch_map_search from './20261222_045528_branch_map_search';

export const migrations = [
  {
    up: migration_20261214_044843_initial.up,
    down: migration_20261214_044843_initial.down,
    name: '20261214_044843_initial',
  },
  {
    up: migration_20261222_041937_editable_pages.up,
    down: migration_20261222_041937_editable_pages.down,
    name: '20261222_041937_editable_pages',
  },
  {
    up: migration_20261222_045528_branch_map_search.up,
    down: migration_20261222_045528_branch_map_search.down,
    name: '20261222_045528_branch_map_search'
  },
];
