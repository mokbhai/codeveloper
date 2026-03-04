import { IsString, IsOptional, IsBoolean, IsUrl } from 'class-validator';

export class CreateApiKeyDto {
  @IsString()
  name: string;

  @IsString()
  provider: string;

  @IsString()
  @IsOptional()
  endpoint?: string;

  @IsString()
  key: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateApiKeyDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  provider?: string;

  @IsString()
  @IsOptional()
  endpoint?: string;

  @IsString()
  @IsOptional()
  key?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
