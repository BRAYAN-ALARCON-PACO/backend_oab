import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { Usuario } from '../usuario/entities/usuario.entity';
import { REFRESH_TOKEN_COOKIE } from '../common/constants/auth.constants';
import {
  ACCESS_TOKEN_COOKIE,
  opcionesCookieAccess,
  opcionesCookieRefresh,
  opcionesLimpiarCookie,
} from './auth-cookie';
import { AuthService } from './auth.service';
import {
  CambiarPasswordDto,
  LoginDto,
  RefreshDto,
  RegisterDto,
} from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(AuthGuard('local'))
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Req() req: Request & { user: Usuario },
    @Res({ passthrough: true }) res: Response,
    @Body() dto: LoginDto,
  ) {
    if (!dto.username || !dto.password) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const resultado = await this.authService.login(req.user);
    res.cookie(
      ACCESS_TOKEN_COOKIE,
      resultado.accessToken,
      opcionesCookieAccess(this.config),
    );
    res.cookie(
      REFRESH_TOKEN_COOKIE,
      resultado.refreshToken,
      opcionesCookieRefresh(this.config),
    );
    return resultado;
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Body() dto: RefreshDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token =
      this.leerCookie(req, REFRESH_TOKEN_COOKIE) ?? dto.refreshToken?.trim();
    if (!token) {
      throw new UnauthorizedException('Refresh token inválido');
    }
    const resultado = await this.authService.refresh(token);
    res.cookie(
      ACCESS_TOKEN_COOKIE,
      resultado.accessToken,
      opcionesCookieAccess(this.config),
    );
    res.cookie(
      REFRESH_TOKEN_COOKIE,
      resultado.refreshToken,
      opcionesCookieRefresh(this.config),
    );
    return resultado;
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(
    @Req() req: Request,
    @Body() dto: RefreshDto,
    @CurrentUser() usuario: UsuarioAutenticado,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken =
      this.leerCookie(req, REFRESH_TOKEN_COOKIE) ?? dto.refreshToken?.trim();
    res.clearCookie(ACCESS_TOKEN_COOKIE, opcionesLimpiarCookie(this.config));
    res.clearCookie(REFRESH_TOKEN_COOKIE, opcionesLimpiarCookie(this.config));
    return this.authService.logout(usuario, refreshToken);
  }

  private leerCookie(req: Request, nombre: string): string | undefined {
    const valor: unknown = req.cookies?.[nombre];
    return typeof valor === 'string' && valor.length > 0 ? valor : undefined;
  }

  @SkipThrottle()
  @Get('me')
  me(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.authService.perfil(usuario.idUsuario);
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('change-password')
  cambiarPassword(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CambiarPasswordDto,
  ) {
    return this.authService.cambiarPassword(
      usuario.idUsuario,
      dto.passwordActual,
      dto.passwordNueva,
    );
  }

  @Roles(NombreRol.ADMINISTRADOR)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('register')
  async registrar(@Body() dto: RegisterDto) {
    const usuario = await this.authService.registrar(dto);
    return { message: 'Usuario registrado correctamente', usuario };
  }
}
