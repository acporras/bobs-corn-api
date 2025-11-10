import { ApiProperty } from '@nestjs/swagger';

export class CornResponseDto {
  @ApiProperty({
    description: 'El emoji de maíz como confirmación',
    example: '🌽',
  })
  message: string;
}
