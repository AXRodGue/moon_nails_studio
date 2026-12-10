import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { DateTime } from 'luxon';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  // 1. Confirmación inmediata al crear o reagendar cita
  async sendBookingConfirmation(appointmentId: string) {
    await this.notificationsQueue.add(
      'booking-confirmation',
      { appointmentId },
      { attempts: 3, backoff: { type: 'exponential', delay: 5000 } },
    );
  }

  // 2. Tarea programada cada hora: Recordatorio 24 horas antes de la cita
  @Cron(CronExpression.EVERY_HOUR)
  async scheduleUpcomingReminders() {
    const now = DateTime.now().toUTC();
    const targetStart = now.plus({ hours: 23 }).toJSDate();
    const targetEnd = now.plus({ hours: 24 }).toJSDate();

    const upcomingAppointments = await this.prisma.appointment.findMany({
      where: {
        status: 'CONFIRMED',
        startTime: { gte: targetStart, lte: targetEnd },
      },
    });

    for (const app of upcomingAppointments) {
      await this.notificationsQueue.add(
        'appointment-reminder',
        { appointmentId: app.id },
        { jobId: `reminder-${app.id}` }, // Evita duplicados
      );
    }
  }

  // 3. Tarea diaria a las 8:00 AM (Hora Colombia): Felicitación y promo de cumpleaños
  @Cron('0 8 * * *', { timeZone: 'America/Bogota' })
  async sendDailyBirthdayPromos() {
    const today = DateTime.now().setZone('America/Bogota');

    // Consulta nativa rápida usando el índice de mes y día
    const birthdayClients = await this.prisma.$queryRaw<
      Array<{ id: string; fullName: string; email: string; phone: string | null }>
    >`
      SELECT id, "fullName", email, phone
      FROM users
      WHERE role = 'CLIENT'
        AND "isActive" = true
        AND "birthDate" IS NOT NULL
        AND EXTRACT(MONTH FROM "birthDate") = ${today.month}
        AND EXTRACT(DAY FROM "birthDate") = ${today.day}
    `;

    for (const client of birthdayClients) {
      await this.notificationsQueue.add('birthday-promo', {
        clientId: client.id,
        fullName: client.fullName,
        email: client.email,
        phone: client.phone,
      });
    }

    this.logger.log(`Encoladas ${birthdayClients.length} notificaciones de cumpleaños.`);
  }
}
