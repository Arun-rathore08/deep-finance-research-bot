import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private jwt: JwtService, private prisma: PrismaClient) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const auth = req.headers.authorization as string | undefined;
    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException();
    const token = auth.slice(7);
    const payload = await this.jwt.verifyAsync(token, { secret: process.env.JWT_SECRET! });
    const session = await this.prisma.session.findUnique({ where: { jwtId: payload.jti } });
    if (!session) throw new UnauthorizedException();
    req.user = { id: payload.sub as string };
    return true;
  }
}
