import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FrontendCadUserService } from 'src/common/services/delphi/user/frontend-cad-user.service';
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from './type/frontend-cad-user.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags("Cadastro dos Destinatários legado")
//@Controller({ path: EndpointName.condoAdminRegistry, version: '1' })
@Controller({ path: 'usuarios', version: '1' })
export class FrontendCadUserController {
  constructor(private readonly usuariosService: FrontendCadUserService) {}

  @Get()
  findAll(@Query() query: FilterUsuarioDto) {
    return this.usuariosService.findAll(query);
  }

  @Get('lookups/mcms')
  listMcmsAtivos() {
    return this.usuariosService.listMcmsAtivos();
  }

  @Get('lookups/mcms/:idMcm/complementos')
  getComplementosConfigMcm(@Param('idMcm', ParseIntPipe) idMcm: number) {
    return this.usuariosService.getComplementosConfigMcm(idMcm);
  }

  @Get('lookups/status')
  listStatusUsuario() {
    return this.usuariosService.listStatusUsuario();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioDto,
  ) {
    return this.usuariosService.update(id, dto);
  }
}