import { Injectable, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';

const resetTokens = new Map<string, { code: string; expires: number }>();

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private hashPassword(pass: string): string {
    return crypto.createHash('sha256').update(pass).digest('hex');
  }

  async logAudit(actorName: string, actorRole: string, action: string, targetName: string, note: string) {
    await this.prisma.auditLog.create({
      data: {
        actorName: actorName || 'Sistema',
        actorRole: actorRole || 'SYSTEM',
        action,
        targetName,
        note: note?.trim() || 'Sin observación registrada',
      },
    });
  }

  async ensureDefaultAdmin() {
    const adminEmail = 'admin@moonnails.com';
    const exists = await this.prisma.user.findUnique({ where: { email: adminEmail } });
    if (!exists) {
      await this.prisma.user.create({
        data: {
          fullName: 'Administradora Moon Nails',
          email: adminEmail,
          phone: '3114825546',
          passwordHash: this.hashPassword('MoonAdmin2026'),
          role: 'ADMIN',
          commissionPct: 0,
          isActive: true,
          isAvailable: true,
          loyaltyStamps: 0,
        },
      });
    }
  }

  async listUsers(roleFilter?: string, onlyActive?: boolean) {
    await this.ensureDefaultAdmin();
    return this.prisma.user.findMany({
      where: {
        ...(roleFilter ? { role: roleFilter as any } : {}),
        ...(onlyActive ? { isActive: true } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        birthDate: true,
        avatarUrl: true,
        commissionPct: true,
        breakHours: true,
        isActive: true,
        isAvailable: true,
        loyaltyStamps: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateAdminUserSettings(
    userId: string,
    data: {
      role?: 'CLIENT' | 'SPECIALIST' | 'ADMIN';
      commissionPct?: number;
      avatarUrl?: string;
      isActive?: boolean;
      actorName?: string;
      note?: string;
    },
  ) {
    if (!data.note || !data.note.trim()) {
      throw new BadRequestException('Debes ingresar una nota obligatoria para registrar esta operación en la auditoría.');
    }
    const current = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!current) throw new NotFoundException('Usuario no encontrado.');

    const nextRole = data.role || current.role;
    const safeCommission = nextRole === 'CLIENT' ? 0 : Number(data.commissionPct ?? current.commissionPct ?? 50);
    const nextActive = data.isActive !== undefined ? Boolean(data.isActive) : current.isActive;

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: nextRole,
        commissionPct: safeCommission,
        isActive: nextActive,
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      },
      select: { id: true, fullName: true, role: true, commissionPct: true, avatarUrl: true, isActive: true },
    });

    await this.logAudit(
      data.actorName || 'Administradora',
      'ADMIN',
      nextActive ? 'ACTUALIZACION_USUARIO' : 'BLOQUEO_USUARIO',
      current.fullName,
      data.note,
    );

    return updated;
  }

  async updateSpecialistAvailability(userId: string, isAvailable: boolean, note: string) {
    if (!note || !note.trim()) {
      throw new BadRequestException('Debes escribir una nota indicando el motivo del cambio de disponibilidad.');
    }
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { isAvailable: Boolean(isAvailable) },
      select: { id: true, fullName: true, isAvailable: true },
    });

    await this.logAudit(
      user.fullName,
      'SPECIALIST',
      isAvailable ? 'ESTILISTA_DISPONIBLE' : 'ESTILISTA_NO_DISPONIBLE',
      user.fullName,
      note,
    );

    return user;
  }

  async updateSpecialistBreaks(userId: string, breakHours: string[], note?: string) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { breakHours },
      select: { id: true, fullName: true, breakHours: true },
    });
    await this.logAudit(
      user.fullName,
      'SPECIALIST',
      'ACTUALIZACION_DESCANSOS',
      user.fullName,
      note || 'Actualización de bloques de descanso: ' + breakHours.join(', '),
    );
    return user;
  }

  async createUserByAdmin(body: {
    fullName: string;
    email: string;
    phone?: string | null;
    password: string;
    role?: 'CLIENT' | 'SPECIALIST' | 'ADMIN';
    commissionPct?: number;
    avatarUrl?: string | null;
  }) {
    const validRole = body.role === 'SPECIALIST' || body.role === 'ADMIN' ? body.role : 'CLIENT';
    const created = await this.register({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone || '',
      password: body.password || 'Moon2026*',
    });
    if (created?.id) {
      await this.prisma.user.update({
        where: { id: created.id },
        data: {
          role: validRole,
          commissionPct: validRole === 'SPECIALIST' ? Number(body.commissionPct ?? 50) : 0,
          ...(body.avatarUrl ? { avatarUrl: body.avatarUrl } : {}),
        },
      });
      await this.logAudit(
        'Administradora',
        'ADMIN',
        'CREACION_USUARIO',
        body.fullName,
        'Usuario creado desde administración con rol ' + validRole,
      );
    }
    return { ...created, role: validRole };
  }

  async register(data: { fullName: string; email: string; phone: string; birthDate?: string; password: string }) {
    const emailClean = data.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email: emailClean } });
    if (exists) {
      throw new BadRequestException('Este correo electrónico ya está registrado.');
    }

    const user = await this.prisma.user.create({
      data: {
        fullName: data.fullName.trim(),
        email: emailClean,
        phone: data.phone ? data.phone.trim() : null,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        passwordHash: this.hashPassword(data.password),
        role: 'CLIENT',
        commissionPct: 0,
        isActive: true,
        isAvailable: true,
        loyaltyStamps: 0,
      },
    });

    await this.logAudit(user.fullName, 'CLIENT', 'REGISTRO_USUARIO', user.fullName, 'Registro de nueva cuenta en el portal.');

    return {
      id: user.id,
      name: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      commissionPct: 0,
      breakHours: user.breakHours,
      isAvailable: user.isAvailable,
      avatarUrl: user.avatarUrl,
      loyaltyStamps: user.loyaltyStamps,
    };
  }

  async login(data: { email: string; password: string }) {
    await this.ensureDefaultAdmin();
    const emailClean = data.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: emailClean } });

    if (!user || user.passwordHash !== this.hashPassword(data.password)) {
      throw new UnauthorizedException('Correo electrónico o contraseña incorrectos.');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Tu cuenta ha sido bloqueada temporalmente por administración. Comunícate con el estudio.');
    }

    return {
      id: user.id,
      name: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      commissionPct: user.role === 'CLIENT' ? 0 : user.commissionPct,
      breakHours: user.breakHours,
      isAvailable: user.isAvailable,
      avatarUrl: user.avatarUrl,
      loyaltyStamps: user.loyaltyStamps,
    };
  }

  async requestPasswordReset(email: string) {
    const emailClean = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: emailClean } });
    if (!user) throw new NotFoundException('No encontramos ninguna cuenta con ese correo.');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    resetTokens.set(emailClean, { code, expires: Date.now() + 15 * 60 * 1000 });
    return { message: 'Código de verificación generado.', devCode: code };
  }

  async confirmPasswordReset(data: { email: string; code: string; newPassword: string }) {
    const emailClean = data.email.trim().toLowerCase();
    const entry = resetTokens.get(emailClean);
    if (!entry || entry.code !== data.code.trim() || Date.now() > entry.expires) {
      throw new BadRequestException('El código es inválido o ha expirado.');
    }
    const user = await this.prisma.user.update({
      where: { email: emailClean },
      data: { passwordHash: this.hashPassword(data.newPassword) },
    });
    resetTokens.delete(emailClean);
    await this.logAudit(user.fullName, user.role, 'CAMBIO_CLAVE', user.fullName, 'Restablecimiento de contraseña mediante código.');
    return { message: 'Contraseña actualizada exitosamente.' };
  }
}
