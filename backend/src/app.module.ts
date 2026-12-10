import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import { AppointmentsController } from './modules/appointments/appointments.controller';

@Module({
  imports: [],
  controllers: [AuthController, AppointmentsController],
  providers: [PrismaService, AuthService],
})
export class AppModule {}
