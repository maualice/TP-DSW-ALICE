import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../common/dtos/pagination.dto';

export enum ProductSortBy {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  TITLE_ASC = 'title_asc',
  TITLE_DESC = 'title_desc',
  NEWEST = 'newest',
}

export class FilterProductsDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter products by category UUID',
    example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({
    description: 'Free text search across title, brand and tags',
    example: 'taladro',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: 'Filter by exact brand name',
    example: 'Stanley',
    required: false,
  })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({
    description: 'Minimum price filter',
    example: 1000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({
    description: 'Maximum price filter',
    example: 50000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({
    description: 'Sort criteria',
    enum: ProductSortBy,
    example: ProductSortBy.PRICE_ASC,
    required: false,
  })
  @IsOptional()
  @IsEnum(ProductSortBy)
  sort?: ProductSortBy;
}
