import { Controller, Get, Post, Patch, Param, Query, Body, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const DEFAULT_SERVICES = [
  { name: 'Manicura Tradicional', durationMin: 45, price: 35000, isActive: true },
  { name: 'Manicura Semipermanente', durationMin: 60, price: 55000, isActive: true },
  { name: 'Base Ruber y Semi', durationMin: 75, price: 68000, isActive: true },
  { name: 'Acrilico y semipermanente', durationMin: 120, price: 120000, isActive: true },
  { name: 'Poligel y semipermanente', durationMin: 120, price: 125000, isActive: true },
  { name: 'Press on', durationMin: 90, price: 95000, isActive: true },
  { name: 'Pedicura Tradicional', durationMin: 50, price: 40000, isActive: true },
  { name: 'Pedicura Semipermanente', durationMin: 60, price: 60000, isActive: true },
];

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly prisma: PrismaService) {}

  private async writeAudit(actorName: string, actorRole: string, action: string, targetName: string, note: string) {
    await this.prisma.auditLog.create({
      data: {
        actorName: actorName || 'Sistema',
        actorRole: actorRole || 'SYSTEM',
        action,
        targetName,
        note: note?.trim() || 'Operación registrada',
      },
    });
  }

  @Get('audit-logs')
  async listAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Get('services')
  async listServices(@Query('includeInactive') includeInactive?: string) {
    const count = await this.prisma.service.count();
    if (count === 0) {
      for (const s of DEFAULT_SERVICES) {
        await this.prisma.service.create({ data: s });
      }
    }
    return this.prisma.service.findMany({
      where: includeInactive === 'true' ? undefined : { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  @Post('services')
  async createService(@Body() body: { name: string; durationMin: number; price: number; note: string; actorName?: string }) {
    if (!body.name?.trim()) throw new BadRequestException('El nombre del servicio es obligatorio.');
    if (!body.note?.trim()) throw new BadRequestException('Debes ingresar una nota de auditoría para agregar el servicio.');

    const created = await this.prisma.service.create({
      data: {
        name: body.name.trim(),
        durationMin: Number(body.durationMin) || 60,
        price: Number(body.price) || 0,
        isActive: true,
      },
    });

    await this.writeAudit(body.actorName || 'Administradora', 'ADMIN', 'CREACION_SERVICIO', created.name, body.note);
    return created;
  }

  @Patch('services/:id')
  async updateService(@Param('id') id: string, @Body() body: { durationMin?: number; price?: number; isActive?: boolean; note: string; actorName?: string }) {
    if (!body.note?.trim()) throw new BadRequestException('Debes ingresar una nota de auditoría para modificar o bloquear el servicio.');

    const updated = await this.prisma.service.update({
      where: { id },
      data: {
        ...(body.durationMin !== undefined ? { durationMin: Number(body.durationMin) } : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });

    await this.writeAudit(
      body.actorName || 'Administradora',
      'ADMIN',
      body.isActive === false ? 'BLOQUEO_SERVICIO' : 'ACTUALIZACION_SERVICIO',
      updated.name,
      body.note,
    );
    return updated;
  }

  @Get('schedule-config')
  async getScheduleConfig() {
    let branch = await this.prisma.branch.findFirst();
    if (!branch) {
      branch = await this.prisma.branch.create({
        data: {
          name: 'Moon Nails Studio Bogota',
          address: 'Bogota, Colombia',
          openHour: '09:00',
          closeHour: '19:00',
          slotMinutes: 60,
          toleranceMinutes: 15,
          exitToleranceMinutes: 15,
          rescheduleMinHours: 1,
          fullMoonDiscountPct: 40,
          twinMoonDiscountPct: 10,
          birthdayDiscountPct: 20,
        },
      });
    }
    return branch;
  }

  @Patch('schedule-config')
  async updateScheduleConfig(@Body() body: any) {
    if (!body.note?.trim()) {
      throw new BadRequestException('Debes ingresar una nota de auditoría para guardar la configuración.');
    }
    const branch = await this.getScheduleConfig();
    const updated = await this.prisma.branch.update({
      where: { id: branch.id },
      data: {
        ...(body.openHour ? { openHour: body.openHour } : {}),
        ...(body.closeHour ? { closeHour: body.closeHour } : {}),
        ...(body.slotMinutes !== undefined ? { slotMinutes: Number(body.slotMinutes) } : {}),
        ...(body.toleranceMinutes !== undefined ? { toleranceMinutes: Number(body.toleranceMinutes) } : {}),
        ...(body.exitToleranceMinutes !== undefined ? { exitToleranceMinutes: Number(body.exitToleranceMinutes) } : {}),
        ...(body.rescheduleMinHours !== undefined ? { rescheduleMinHours: Number(body.rescheduleMinHours) } : {}),
        ...(body.fullMoonDiscountPct !== undefined ? { fullMoonDiscountPct: Number(body.fullMoonDiscountPct) } : {}),
        ...(body.twinMoonDiscountPct !== undefined ? { twinMoonDiscountPct: Number(body.twinMoonDiscountPct) } : {}),
        ...(body.birthdayDiscountPct !== undefined ? { birthdayDiscountPct: Number(body.birthdayDiscountPct) } : {}),
        ...(body.instagramUrl !== undefined ? { instagramUrl: body.instagramUrl } : {}),
        ...(body.facebookUrl !== undefined ? { facebookUrl: body.facebookUrl } : {}),
        ...(body.tiktokUrl !== undefined ? { tiktokUrl: body.tiktokUrl } : {}),
        ...(body.whatsappUrl !== undefined ? { whatsappUrl: body.whatsappUrl } : {}),
      },
    });
    await this.writeAudit(body.actorName || 'Administradora', 'ADMIN', 'CONFIGURACION_ESTUDIO', 'Parámetros Globales', body.note);
    return updated;
  }

  @Get('notifications')
  async listNotifications(@Query('userId') userId: string) {
    if (!userId) return [];
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  @Patch('notifications/:userId/read-all')
  async markNotificationsRead(@Param('userId') userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { ok: true };
  }

  @Get()
  async list(@Query('clientId') clientId?: string, @Query('specialistId') specialistId?: string) {
    return this.prisma.appointment.findMany({
      where: {
        ...(clientId ? { clientId } : {}),
        ...(specialistId ? { specialistId } : {}),
      },
      include: {
        client: { select: { id: true, fullName: true, phone: true, loyaltyStamps: true } },
        specialist: { select: { id: true, fullName: true, avatarUrl: true, commissionPct: true } },
        service: { select: { id: true, name: true, price: true, durationMin: true } },
      },
      orderBy: { startTime: 'desc' },
    });
  }

  @Post()
  async create(@Body() body: {
    clientId: string;
    specialistId: string;
    serviceName: string;
    date: string;
    time: string;
    note?: string;
    actorName?: string;
    actorRole?: string;
  }) {
    if (!body.note?.trim()) {
      throw new BadRequestException('Debes escribir una nota u observación para registrar la reserva.');
    }

    const requestedStart = new Date(body.date + 'T' + body.time + ':00-05:00');
    const now = new Date();
    const minAllowed = new Date(now.getTime() + 60 * 60 * 1000);

    if (isNaN(requestedStart.getTime()) || requestedStart.getTime() < now.getTime()) {
      throw new BadRequestException('No puedes agendar una cita en una fecha u hora que ya pasó.');
    }
    if (requestedStart.getTime() < minAllowed.getTime()) {
      throw new BadRequestException('Debes reservar con al menos 1 hora de anticipación respecto a la hora actual.');
    }

    const client = await this.prisma.user.findUnique({ where: { id: body.clientId } });
    if (!client || !client.isActive) {
      throw new BadRequestException('La clienta se encuentra bloqueada y no puede generar reservas.');
    }

    const specialist = await this.prisma.user.findUnique({ where: { id: body.specialistId } });
    if (!specialist || !specialist.isActive || !specialist.isAvailable) {
      throw new BadRequestException('La especialista seleccionada no se encuentra disponible en este momento.');
    }

    const dayStart = new Date(body.date + 'T00:00:00-05:00');
    const dayEnd = new Date(body.date + 'T23:59:59-05:00');
    const existingSameDay = await this.prisma.appointment.findFirst({
      where: {
        clientId: body.clientId,
        status: { in: ['CONFIRMED', 'COMPLETED'] },
        startTime: { gte: dayStart, lte: dayEnd },
      },
    });
    if (existingSameDay) {
      throw new BadRequestException('Esta clienta ya tiene una reserva registrada para el día ' + body.date + '. Solo se permite 1 reserva diaria.');
    }

    if (specialist.breakHours?.includes(body.time)) {
      throw new BadRequestException('El bloque de las ' + body.time + ' corresponde a la hora de descanso de la especialista.');
    }

    const slotConflict = await this.prisma.appointment.findFirst({
      where: {
        specialistId: body.specialistId,
        status: { in: ['CONFIRMED', 'COMPLETED'] },
        startTime: requestedStart,
      },
    });
    if (slotConflict) {
      throw new BadRequestException('El bloque de las ' + body.time + ' ya se encuentra reservado.');
    }

    const service = await this.prisma.service.findFirst({ where: { name: body.serviceName, isActive: true } });
    if (!service) {
      throw new BadRequestException('El servicio seleccionado no existe o está bloqueado.');
    }

    const branch = await this.getScheduleConfig();
    const endTime = new Date(requestedStart.getTime() + service.durationMin * 60 * 1000);

    const created = await this.prisma.appointment.create({
      data: {
        branchId: branch.id,
        clientId: body.clientId,
        specialistId: body.specialistId,
        serviceId: service.id,
startTime: requestedStart,
endTime,
status: 'CONFIRMED',
finalPrice: Number(service.price),
discountApplied: 0,
stamped: false,
},
});
await this.prisma.notification.create({
data: {
userId: body.clientId,
title: 'Cita Confirmada · Moon Nails Studio',
message: 'Tu cita de ' + service.name + ' con ' + specialist.fullName + ' quedó agendada para el ' + body.date + ' a las ' + body.time + '. Nota: ' + body.note,
},
});
await this.writeAudit(
body.actorName || client.fullName,
body.actorRole || 'CLIENT',
'CITA_AGENDADA',
client.fullName + ' -> ' + specialist.fullName + ' (' + body.date + ' ' + body.time + ')',
body.note,
);
return created;
}
@Patch(':id/reschedule')
async reschedule(@Param('id') id: string, @Body() body: { date: string; time: string; note: string; actorName?: string; actorRole?: string }) {
if (!body.note?.trim()) {
throw new BadRequestException('Debes ingresar una nota obligatoria explicando el motivo de la reagenda.');
}
const existing = await this.prisma.appointment.findUnique({
where: { id },
include: { service: true, specialist: true, client: true },
});
if (!existing) throw new BadRequestException('Cita no encontrada.');
const branch = await this.getScheduleConfig();
const minHours = branch.rescheduleMinHours ?? 1;
const now = new Date();
const limitTime = new Date(existing.startTime.getTime() - minHours * 60 * 60 * 1000);
if (now.getTime() > limitTime.getTime()) {
throw new BadRequestException('Solo se permite reagendar con al menos ' + minHours + ' hora(s) de anticipación antes de la cita.');
}
const newStart = new Date(body.date + 'T' + body.time + ':00-05:00');
const minFuture = new Date(now.getTime() + 60 * 60 * 1000);
if (newStart.getTime() < minFuture.getTime()) {
throw new BadRequestException('El nuevo horario debe ser al menos 1 hora después de la hora actual.');
}
const conflict = await this.prisma.appointment.findFirst({
where: {
id: { not: id },
specialistId: existing.specialistId,
status: { in: ['CONFIRMED', 'COMPLETED'] },
startTime: newStart,
},
});
if (conflict) {
throw new BadRequestException('El bloque de las ' + body.time + ' ya está ocupado.');
}
const endTime = new Date(newStart.getTime() + (existing.service?.durationMin || 60) * 60 * 1000);
const updated = await this.prisma.appointment.update({
where: { id },
data: { startTime: newStart, endTime, status: 'CONFIRMED' },
});
await this.prisma.notification.create({
data: {
userId: existing.clientId,
title: 'Cita Reagendada · Moon Nails Studio',
message: 'Tu cita con ' + (existing.specialist?.fullName || 'tu especialista') + ' fue movida para el ' + body.date + ' a las ' + body.time + '. Motivo: ' + body.note,
},
});
await this.writeAudit(
body.actorName || existing.specialist?.fullName || 'Usuario',
body.actorRole || 'SPECIALIST',
'CITA_REAGENDADA',
existing.client.fullName + ' (' + body.date + ' ' + body.time + ')',
body.note,
);
return updated;
}
@Patch(':id/complete')
async completeAndStamp(@Param('id') id: string, @Body() body: { promoType?: 'NONE' | 'FULL_MOON' | 'TWIN_MOON' | 'BIRTHDAY'; note: string; actorName?: string }) {
if (!body?.note?.trim()) {
throw new BadRequestException('Debes ingresar una nota del servicio realizado antes de cobrar y sellar.');
}
const existing = await this.prisma.appointment.findUnique({
where: { id },
include: { service: true, client: true, specialist: true },
});
if (!existing) throw new BadRequestException('Cita no encontrada.');
if (existing.stamped || existing.status === 'COMPLETED') {
throw new BadRequestException('Esta cita ya fue cobrada y ya generó su sello lunar.');
}
const branch = await this.getScheduleConfig();
const basePrice = Number(existing.service?.price || existing.finalPrice);
let discountPct = 0;
let promoLabel: string | null = null;
if (body?.promoType === 'FULL_MOON') {
discountPct = branch.fullMoonDiscountPct;
promoLabel = 'Luna Llena (' + discountPct + '%)';
} else if (body?.promoType === 'TWIN_MOON') {
discountPct = branch.twinMoonDiscountPct;
promoLabel = 'Luna Gemela (' + discountPct + '%)';
} else if (body?.promoType === 'BIRTHDAY') {
discountPct = branch.birthdayDiscountPct;
promoLabel = 'Cumpleaños (' + discountPct + '%)';
}
const discountedTotal = Math.round(basePrice * (1 - discountPct / 100));
await this.prisma.appointment.update({
where: { id },
data: {
status: 'COMPLETED',
finalPrice: discountedTotal,
discountApplied: discountPct,
promoName: promoLabel,
stamped: true,
},
});
const nextStamps = existing.client.loyaltyStamps >= 10 ? 1 : existing.client.loyaltyStamps + 1;
await this.prisma.user.update({
where: { id: existing.clientId },
data: { loyaltyStamps: nextStamps },
});
await this.writeAudit(
body.actorName || existing.specialist?.fullName || 'Estilista',
'SPECIALIST',
'COBRO_Y_SELLO_LUNAR',
existing.client.fullName + ' ($' + discountedTotal.toLocaleString('es-CO') + ')',
body.note,
);
return { status: 'COMPLETED', finalPrice: discountedTotal, discountApplied: discountPct };
}
@Patch(':id/cancel')
async cancel(@Param('id') id: string, @Body() body?: { note?: string; actorName?: string }) {
const app = await this.prisma.appointment.update({
where: { id },
data: { status: 'CANCELLED' },
include: { client: true },
});
await this.writeAudit(body?.actorName || app.client.fullName, 'CLIENT', 'CITA_CANCELADA', app.client.fullName, body?.note || 'Cancelación desde portal de clienta.');
return app;
}
@Patch(':id/rate')
async rate(@Param('id') id: string, @Body() body: { rating: number }) {
return this.prisma.appointment.update({
where: { id },
data: { rating: Number(body.rating) },
});
}
}
