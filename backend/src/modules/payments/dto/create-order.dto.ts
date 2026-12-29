import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNumber, IsOptional, IsString, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CartItemDto {
  @ApiProperty({ description: 'Product ID' })
  @IsInt()
  @Min(1)
  product_id: number;

  @ApiProperty({ description: 'Ignorado: el servidor usa el valor de la base de datos', required: false, deprecated: true })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Ignorado: el servidor usa el valor de la base de datos', required: false, deprecated: true })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiProperty({ description: 'Quantity', minimum: 1, default: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class PlanItemDto {
  @ApiProperty({ description: 'Plan ID' })
  @IsInt()
  @Min(1)
  plan_id: number;

  @ApiProperty({ description: 'Ignorado: el servidor usa el valor de la base de datos', required: false, deprecated: true })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Ignorado: el servidor usa el valor de la base de datos', required: false, deprecated: true })
  @IsOptional()
  @IsNumber()
  price?: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'Cart items (products)', type: [CartItemDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  @IsOptional()
  items?: CartItemDto[];

  @ApiProperty({ description: 'Plan to purchase', type: PlanItemDto, required: false })
  @ValidateNested()
  @Type(() => PlanItemDto)
  @IsOptional()
  plan?: PlanItemDto;

  @ApiProperty({ description: 'Coupon code', required: false })
  @IsString()
  @IsOptional()
  coupon_code?: string;
}

export class CreateOrderResponseDto {
  @ApiProperty({ description: 'PayPal Order ID' })
  order_id: string;

  @ApiProperty({ description: 'Order status' })
  status: string;

  @ApiProperty({ description: 'Approval URL for redirect' })
  approval_url: string;
}
