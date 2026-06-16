import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../users/user.entity';
import * as fs from 'fs';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userRepository = app.get<Repository<User>>(getRepositoryToken(User));
  const dataSource = app.get(DataSource);

  // 清空相关表（使用CASCADE）
  console.log('Clearing tables...');
  await dataSource.query('TRUNCATE TABLE users CASCADE');
  console.log('Tables cleared.');

  const userData = JSON.parse(fs.readFileSync('user.json', 'utf-8'));

  for (const user of userData) {
    try {
      console.log(`Creating user ${user.email}...`);
      const hashedPassword = await bcrypt.hash('123456', 10);
      const newUser = userRepository.create({
        id: user.id,
        email: user.email,
        password: hashedPassword,
        name: user.name,
        role: user.role,
        department: user.department,
        managerId: user.managerId || null,
        needPasswordChange: user.needPasswordChange,
      });
      await userRepository.save(newUser);
    } catch (error) {
      console.error(`Error processing user ${user.email}:`, error.message);
    }
  }

  console.log('User import completed!');
  await app.close();
}

bootstrap();