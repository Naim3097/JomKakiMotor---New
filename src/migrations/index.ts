import * as migration_20261214_044843_initial from './20261214_044843_initial';

export const migrations = [
  {
    up: migration_20261214_044843_initial.up,
    down: migration_20261214_044843_initial.down,
    name: '20261214_044843_initial'
  },
];
