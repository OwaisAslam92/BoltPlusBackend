import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

import { PRODUCTS, STATUS, USER_GENDER } from '_app/enums';
import { userNameRegex } from '_app/utils';

export class CreateAdminUserDto {
  @IsString()
  public firstName: string;

  @IsString()
  public lastName: string;

  @IsEmail()
  public email: string;

  @IsOptional()
  @IsString()
  public password: string;

  @IsOptional()
  @IsString()
  public invitedBy: string;

  @IsOptional()
  @IsString()
  public role: string;
}

export class AcceptAdminInviteDto {
  @IsString()
  public firstName: string;

  @IsString()
  public lastName: string;

  @IsEmail()
  public email: string;

  @IsString()
  public password: string;

  @IsString()
  public token: string;
}

export class UpdateAdminUserDto {
  @IsString()
  public firstName: string;

  @IsString()
  public lastName: string;

  @IsOptional()
  @IsString()
  public role: string;
}

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  public firstName: string;

  @IsString()
  @IsNotEmpty()
  public lastName: string;

  @IsEmail({}, { message: 'Invalid email address' })
  @IsNotEmpty()
  public email: string;

  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  public password: string;

  @IsString()
  @Matches(userNameRegex, { message: 'Invalid username' })
  @MinLength(3)
  @MaxLength(32)
  @IsNotEmpty()
  public username: string;

  @IsOptional()
  @IsString()
  public phone: string;

  @IsOptional()
  @IsEnum(USER_GENDER)
  public gender: USER_GENDER;

  @IsEnum(PRODUCTS)
  public product: PRODUCTS;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  public firstName: string;

  @IsOptional()
  @IsString()
  public lastName: string;

  @IsOptional()
  @IsString()
  public username: string;

  @IsOptional()
  @IsString()
  public language: string;

  @IsOptional()
  @IsEnum(USER_GENDER)
  public gender: USER_GENDER;

  @IsOptional()
  @IsArray()
  public interests: Array<string>;

  @IsOptional()
  @IsString()
  public bio: string;

  @IsOptional()
  @IsString()
  public discordId: string;

  @IsOptional()
  @IsString()
  public twitterId: string;

  @IsOptional()
  @IsString()
  public instagramId: string;

  @IsOptional()
  @IsUrl()
  @ValidateIf((e) => e.website !== '')
  @IsString()
  public website: string;

  @IsOptional()
  @IsUrl()
  @ValidateIf((e) => e.photoUrl !== '')
  @IsString()
  photoUrl?: string;

  @IsOptional()
  @IsUrl()
  @ValidateIf((e) => e.coverImage !== '')
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsString()
  public comment: string;

  @IsOptional()
  @IsBoolean()
  public subscribeEmail: boolean;

  @IsOptional()
  @IsBoolean()
  public allowUserTracking: boolean;

  @IsOptional()
  @IsArray()
  public interestes: Array<string>;

  @IsOptional()
  @IsString()
  public url: string;
}

export class StreamProfileDto {
  @IsOptional()
  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsArray()
  public languages: string[];

  @IsOptional()
  @IsArray()
  public countries: string[];

  @IsOptional()
  @IsUrl({}, { message: 'Invalid URL provided' })
  @ValidateIf((e) => e.thumbnail !== '')
  @IsString()
  thumbnail: string;

  @IsOptional()
  @IsString()
  tvBackgroundColor: string;

  @IsOptional()
  @IsString()
  public twitterId: string;

  @IsOptional()
  @IsBoolean()
  public isPremium: boolean;

  @IsOptional()
  @IsBoolean()
  public isLive: boolean;

  @IsOptional()
  @IsBoolean()
  public disableAutoRewindPost: boolean;

  @IsOptional()
  @IsBoolean()
  public enableChat: boolean;

  @IsOptional()
  @IsBoolean()
  public enableTip: boolean;

  @IsOptional()
  @IsString()
  public protocol: string;

  @IsOptional()
  @IsString()
  public sourceType: string;

  @IsOptional()
  @IsArray()
  public categories: string[];

  @IsOptional()
  @IsArray()
  public tags: string[];

  @IsOptional()
  @IsBoolean()
  public isOnWeb: boolean;

  @IsOptional()
  @IsBoolean()
  public isOnTV: boolean;

  @IsOptional()
  @IsBoolean()
  public isOnMobile: boolean;

  @IsOptional()
  @IsArray()
  public restrictedCountries: string[];

  @IsOptional()
  @IsArray()
  public availableCountries: string[];

  @IsOptional()
  @IsEnum(STATUS)
  public status: string;
}

export class UserOnboardingDto extends UpdateProfileDto {
  @IsString()
  @Matches(userNameRegex, { message: 'Invalid username' })
  public username: string;
}

export class UserFollowDto {
  @IsBoolean()
  public follow: boolean;
}

// export class SuspendUserDto {
//   @IsString()
//   public userId: string;

//   @IsBoolean()
//   public suspended: boolean;
// }

export class SuspendAccountDto {
  public admin: string;

  @IsString()
  public user: string;

  @IsBoolean()
  public suspended: boolean;

  @IsOptional()
  @IsBoolean()
  public resetStreamKey: boolean;

  @IsOptional()
  @IsBoolean()
  public sendEmail: boolean;

  @IsOptional()
  @IsBoolean()
  public overrideEmail: boolean;

  @IsOptional()
  @IsString()
  public emailMessage: string;

  @IsString()
  @IsOptional()
  public email: string;

  @IsString()
  @IsOptional()
  public fullName: string;
}
