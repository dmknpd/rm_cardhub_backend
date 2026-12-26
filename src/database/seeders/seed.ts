import dataSource from '../datasource';
import { runSeeders } from 'typeorm-extension';
import UserSeeder from './user.seeder';
import '../factories/user.factory';
import LocationSeeder from './location.seeder';
import EpisodeSeeder from './episode.seeder';
import CardSeeder from './card.seeder';

async function main() {
  console.log('-----Seeding started-----');

  await dataSource.initialize();

  await runSeeders(dataSource, {
    seeds: [UserSeeder, LocationSeeder, EpisodeSeeder, CardSeeder],
  });

  await dataSource.destroy();
  console.log('-----Seeding done!-----');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
