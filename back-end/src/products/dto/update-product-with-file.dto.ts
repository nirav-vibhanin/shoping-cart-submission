import { PartialType } from '@nestjs/swagger';
import { CreateProductWithFileDto } from './create-product-with-file.dto';

export class UpdateProductWithFileDto extends PartialType(CreateProductWithFileDto) {}
