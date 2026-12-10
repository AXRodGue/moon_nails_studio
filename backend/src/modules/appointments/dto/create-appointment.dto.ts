// src/modules/appointments/dto/create-appointment.dto.ts
import { IsUUID, IsISO8601, IsOptional, IsString, MaxLength, Matches } from 'class-validator';

export class GetAvailabilityQueryDto {
  @IsUUID('4', { message: 'El ID del especialista debe ser un UUID válido.' })
  specialistId: string;

  @IsUUID('4', { message: 'El ID del servicio debe ser un UUID válido.' })
  serviceId: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener el formato YYYY-MM-DD.' })
  date: string;
}

export class CreateAppointmentDto {
  @IsUUID('4')
  clientId: string;

  @IsUUID('4')
  specialistId: string;

  @IsUUID('4')
  serviceId: string;

  @IsISO8601({ strict: true }, { message: 'La hora de inicio debe estar en formato ISO 8601.' })
  startTimeIso: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  promoCode?: string;
}

export class CancelAppointmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;
}

export class RescheduleAppointmentDto {
  @IsISO8601({ strict: true }, { message: 'La nueva hora debe estar en formato ISO 8601.' })
  newStartTimeIso: string;

  @IsOptional()
  @IsUUID('4')
  newSpecialistId?: string;
}

