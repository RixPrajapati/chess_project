import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User, UserDocument } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async register(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const email = createUserDto.email.toLowerCase().trim();
    const existingUser = await this.userModel.findOne({ email }).exec();

    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const password = await bcrypt.hash(createUserDto.password, 12);

    try {
      const createdUser = await this.userModel.create({
        name: createUserDto.name,
        email,
        password,
      });
      const user = (createdUser as UserDocument).toObject();
      const { password: _password, ...safeUser } = user;
      return safeUser as Omit<User, 'password'>;
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }
}
