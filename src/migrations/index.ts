import * as migration_20261226_024327_initial from './20261226_024327_initial';
import * as migration_20261226_024850_setup from './20261226_024850_setup';
import * as migration_20261226_041205_home_about from './20261226_041205_home_about';

export const migrations = [
  {
    up: migration_20261226_024327_initial.up,
    down: migration_20261226_024327_initial.down,
    name: '20261226_024327_initial',
  },
  {
    up: migration_20261226_024850_setup.up,
    down: migration_20261226_024850_setup.down,
    name: '20261226_024850_setup',
  },
  {
    up: migration_20261226_041205_home_about.up,
    down: migration_20261226_041205_home_about.down,
    name: '20261226_041205_home_about'
  },
];
