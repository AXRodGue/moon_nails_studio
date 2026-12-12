import { Controller, Get, Post, Patch, Param, Query, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('users')
  listUsers(@Query('role') role?: string, @Query('onlyActive') onlyActive?: string) {
    return this.authService.listUsers(role, onlyActive === 'true');
  }

  @Patch('users/:id/admin-settings')
  updateAdminSettings(@Param('id') id: string, @Body() body: any) {
    return this.authService.updateAdminUserSettings(id, body);
  }

  @Patch('users/:id/availability')
  updateAvailability(@Param('id') id: string, @Body() body: { isAvailable: boolean; note: string }) {
    return this.authService.updateSpecialistAvailability(id, body.isAvailable, body.note);
  }

  @Patch('users/:id/breaks')
  updateBreaks(@Param('id') id: string, @Body() body: { breakHours: string[]; note?: string }) {
    return this.authService.updateSpecialistBreaks(id, body.breakHours, body.note);
  }

  @Post('users')
  createUserByAdmin(@Body() body: any) {
    return this.authService.createUserByAdmin(body);
  }

  @Post('register')
  register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() body: any) {
    return this.authService.login(body);
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email: string }) {
    return this.authService.requestPasswordReset(body.email);
  }

  @Post('reset-password')
  resetPassword(@Body() body: { email: string; code: string; newPassword: string }) {
    return this.authService.confirmPasswordReset(body);
  }
}
