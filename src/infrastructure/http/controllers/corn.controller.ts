import { Controller, Post, HttpCode, HttpStatus, Ip } from '@nestjs/common';
import { BuyCornUseCase } from '../../../application/use-cases/buy-corn.use-case';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CornResponseDto } from '../dto/corn-response.dto';

@ApiTags('corn')
@Controller('corn')
export class CornController {
  constructor(private readonly buyCornUseCase: BuyCornUseCase) {}

  @Post('buy')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Comprar una unidad de maíz',
    description:
      'Intenta comprar un maíz. Está limitado a 1 por minuto por IP.',
  })
  @ApiResponse({
    status: 200,
    description: 'Compra exitosa.',
    type: CornResponseDto,
  })
  @ApiResponse({
    status: 429,
    description: 'Límite de peticiones excedido (Too Many Requests).',
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor.',
  })
  async buyCorn(@Ip() ip: string) {
    return this.buyCornUseCase.execute(ip);
  }
}
