import { config } from 'dotenv';
import { setSeederFactory } from 'typeorm-extension';
import { User, UserRole } from '../entities/users/user.entity';
import bcrypt from 'bcrypt';

config();

export default setSeederFactory(User, async (faker) => {
  const user = new User();

  const password = faker.internet.password();
  const saltRounds = Number(process.env.BCRYPT_SALT) || 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  user.login = faker.internet.userName();
  user.email = faker.internet.email();
  user.password = hashedPassword;
  user.role = UserRole.USER;
  user.rating = faker.number.int({ min: 0, max: 100 });
  user.last_visit_date = faker.date.recent();
  user.created_at = new Date();
  user.updated_at = new Date();
  return user;
});
