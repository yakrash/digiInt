import { ApiProperty, PickType } from '@nestjs/swagger';

import { IsNotEmpty, IsString } from 'class-validator';

import { DEFAULT_SESSION_ID } from '../../../constants/auth.constants';
import { CreateUserDto } from '../../user/dto/create-user.dto';

export class LoginDto extends PickType(CreateUserDto, ['login', 'password'] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: DEFAULT_SESSION_ID,
    default: DEFAULT_SESSION_ID,
    description: 'Session ID',
    required: false,
  })
  readonly sessionId: string;
}
