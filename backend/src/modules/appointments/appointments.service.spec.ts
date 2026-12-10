// src/modules/appointments/appointments.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsService } from './appointments.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DateTime } from 'luxon';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let prisma: jest.Mocked<PrismaService>;

  const mockPrisma = {
    service: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    promotion: { findFirst: jest.fn() },
    appointment: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    businessConfig: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
    prisma = module.get(PrismaService);
    jest.clearAllMocks();
  });

  describe('createAppointment - Promoción de Cumpleaños', () => {
    it('debe aplicar el descuento de cumpleaños automáticamente si la cita es en el mes de nacimiento y no se ha usado en el año', async () => {
      const appointmentDateIso = '2026-12-15T15:00:00.000Z';

      mockPrisma.service.findUnique.mockResolvedValue({
        id: 'srv-1',
        durationMinutes: 60,
        price: new Prisma.Decimal(100000),
      });

      // Cliente nacido en diciembre (mes 12)
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'cli-1',
        birthDate: new Date('1995-12-10T00:00:00.000Z'),
      });

      // No ha usado promo de cumpleaños este año
      mockPrisma.appointment.findFirst.mockResolvedValue(null);

      // Existe promo activa del 20% por cumpleaños
      mockPrisma.promotion.findFirst.mockResolvedValue({
        id: 'promo-bday',
        discountType: 'PERCENTAGE',
        discountValue: new Prisma.Decimal(20),
        isBirthdayPromo: true,
      });

      mockPrisma.appointment.create.mockImplementation(({ data }) => Promise.resolve(data));

      const result = await service.createAppointment({
        clientId: 'cli-1',
        specialistId: 'spec-1',
        serviceId: 'srv-1',
        startTimeIso: appointmentDateIso,
      });

      expect(result.promotionId).toBe('promo-bday');
      expect(Number(result.finalPrice)).toBe(80000); // 100.000 - 20%
    });

    it('debe lanzar ConflictException si PostgreSQL detecta cruce de horarios (GIST)', async () => {
      mockPrisma.service.findUnique.mockResolvedValue({
        id: 'srv-1',
        durationMinutes: 60,
        price: new Prisma.Decimal(50000),
      });
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'cli-1', birthDate: null });

      const prismaOverlapError = new Prisma.PrismaClientKnownRequestError(
        'conflicting key value violates exclusion constraint "no_overlapping_appointments"',
        { code: 'P2004', clientVersion: '5.0.0' },
      );
      mockPrisma.appointment.create.mockRejectedValue(prismaOverlapError);

      await expect(
        service.createAppointment({
          clientId: 'cli-1',
          specialistId: 'spec-1',
          serviceId: 'srv-1',
          startTimeIso: '2026-12-15T15:00:00.000Z',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('cancelAppointment - Validación de Tiempo Mínimo', () => {
    it('debe rechazar la cancelación si faltan menos horas de las configuradas', async () => {
      // Cita programada para dentro de 5 horas
      const soonStartTime = DateTime.now().plus({ hours: 5 }).toJSDate();

      mockPrisma.appointment.findUnique.mockResolvedValue({
        id: 'app-1',
        status: 'CONFIRMED',
        startTime: soonStartTime,
      });

      // Configuración exige mínimo 24 horas de anticipación
      mockPrisma.businessConfig.findUnique.mockResolvedValue({
        id: 1,
        minCancellationHours: 24,
      });

      await expect(service.cancelAppointment('valid-token', 'Imprevisto')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
