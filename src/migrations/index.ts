import * as migration_20261226_024327_initial from './20261226_024327_initial';
import * as migration_20261226_024850_setup from './20261226_024850_setup';
import * as migration_20261226_041205_home_about from './20261226_041205_home_about';
import * as migration_20261226_042213_workflows from './20261226_042213_workflows';
import * as migration_20261226_045830_blog from './20261226_045830_blog';
import * as migration_20261226_051032_topics from './20261226_051032_topics';
import * as migration_20261226_055950_customers from './20261226_055950_customers';
import * as migration_20261226_061654_policies from './20261226_061654_policies';
import * as migration_20261226_064502_orders from './20261226_064502_orders';
import * as migration_20261226_074212_library from './20261226_074212_library';
import * as migration_20261226_083503_marketing from './20261226_083503_marketing';
import * as migration_20261226_093143_course_waitlist from './20261226_093143_course_waitlist';
import * as migration_20261228_060011_workflow_guide from './20261228_060011_workflow_guide';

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
    name: '20261226_041205_home_about',
  },
  {
    up: migration_20261226_042213_workflows.up,
    down: migration_20261226_042213_workflows.down,
    name: '20261226_042213_workflows',
  },
  {
    up: migration_20261226_045830_blog.up,
    down: migration_20261226_045830_blog.down,
    name: '20261226_045830_blog',
  },
  {
    up: migration_20261226_051032_topics.up,
    down: migration_20261226_051032_topics.down,
    name: '20261226_051032_topics',
  },
  {
    up: migration_20261226_055950_customers.up,
    down: migration_20261226_055950_customers.down,
    name: '20261226_055950_customers',
  },
  {
    up: migration_20261226_061654_policies.up,
    down: migration_20261226_061654_policies.down,
    name: '20261226_061654_policies',
  },
  {
    up: migration_20261226_064502_orders.up,
    down: migration_20261226_064502_orders.down,
    name: '20261226_064502_orders',
  },
  {
    up: migration_20261226_074212_library.up,
    down: migration_20261226_074212_library.down,
    name: '20261226_074212_library',
  },
  {
    up: migration_20261226_083503_marketing.up,
    down: migration_20261226_083503_marketing.down,
    name: '20261226_083503_marketing',
  },
  {
    up: migration_20261226_093143_course_waitlist.up,
    down: migration_20261226_093143_course_waitlist.down,
    name: '20261226_093143_course_waitlist',
  },
  {
    up: migration_20261228_060011_workflow_guide.up,
    down: migration_20261228_060011_workflow_guide.down,
    name: '20261228_060011_workflow_guide'
  },
];
