import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService, private readonly prisma: PrismaClient) {}

  async register(email: string, password: string) {
    const hash = await argon2.hash(password);
    const user = await this.prisma.user.create({ data: { email, password: hash } });
    return this.issue(user.id);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await argon2.verify(user.password, password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issue(user.id);
  }

  private async issue(userId: string) {
    const jwtId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000);
    await this.prisma.session.create({ data: { userId, jwtId, expiresAt } });
    const token = await this.jwt.signAsync({ sub: userId, jti: jwtId });
    return { token };
  }
}
