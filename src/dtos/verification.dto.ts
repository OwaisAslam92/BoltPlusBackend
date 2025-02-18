import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class EmailVerifyTokenDto {
  @IsString()
  public token: string;
}

export class ResetPasswordTokenDto extends EmailVerifyTokenDto {
  @IsEmail()
  public email: string;

  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  public password: string;
}

export class TvTokenDto {
  @IsString()
  public token: string;
}

export class TokenBodyDto {
  @IsString()
  public token: string;
}
