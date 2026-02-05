import { IsOptional, IsString, IsBoolean, MaxLength } from 'class-validator';

export class UpdateBlogDto {
  @IsString()
  @IsOptional()
  @MaxLength(255, { message: 'Title cannot exceed 255 characters' })
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255, { message: 'Slug cannot exceed 255 characters' })
  slug?: string;

  @IsBoolean()
  @IsOptional()
  published?: boolean;
}
