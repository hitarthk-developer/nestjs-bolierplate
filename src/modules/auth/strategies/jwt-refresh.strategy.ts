import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@database/prisma.service.js';
import { JwtRefreshPayload } from '../types/jwt-payload.type.js';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private prismaService: PrismaService,
  ) {
    const secret = configService.get<string>('jwt.refreshSecret');

    if (!secret) {
      throw new Error(
        'JWT Refresh Secret is not defined in the environment configuration',
      );
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtRefreshPayload): Promise<any> {
    const refreshToken = await this.prismaService.refreshToken.findUnique({
      where: { id: payload.tokenId },
      include: { user: true },
    });

    if (
      !refreshToken ||
      refreshToken.revokedAt ||
      new Date() > refreshToken.expiresAt
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return {
      userId: refreshToken.user.id,
      tokenId: refreshToken.id,
    };
  }
}
