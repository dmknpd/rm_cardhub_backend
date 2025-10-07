import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User, UserRole } from '../entities/users/user.entity';
import bcrypt from 'bcrypt';

export default class UserSeeder implements Seeder {
  public async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<any> {
    const repository = dataSource.getRepository(User);
    await repository.query('TRUNCATE "users" RESTART IDENTITY CASCADE;');

    //admin
    const hashedPassword: string = await bcrypt.hash('1234', 10);

    await repository.insert({
      login: 'admin',
      email: 'admin@mail.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      rating: 100,
    });

    const userFactory = factoryManager.get(User);
    await userFactory.saveMany(20);
  }
}
