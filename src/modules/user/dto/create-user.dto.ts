import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsEnum, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

import { UserRole } from '../../../database/entities/user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'test@test.com', description: 'Login' })
  @IsString({ message: 'Login must be a string' })
  @IsNotEmpty({ message: 'Login should not be empty' })
  @IsEmail()
  login: string;

  @ApiProperty({ example: 'P@ssw0rd', description: 'User password' })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password should not be empty' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @Matches(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9_.]{8,}$/, {
    message:
      'Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, and one number. Only Latin letters and digits are allowed.',
  })
  password: string;

  @ApiProperty({ example: UserRole.USER, description: 'User role', enum: UserRole })
  @IsEnum(UserRole, { message: 'Role must be either admin or user' })
  role: UserRole = UserRole.USER;
}
