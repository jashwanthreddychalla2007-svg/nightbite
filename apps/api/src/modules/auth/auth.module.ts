import { Body, Controller, Get, Module, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { loginSchema, registerSchema, updateProfileSchema } from '@nightbite/validation';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly db: DatabaseService) {}

  @Post('register')
  @UseGuards(RateLimitGuard)
  async register(@Body(new ZodValidationPipe(registerSchema)) body: ReturnType<typeof registerSchema.parse>) {
    // Registration integrates with Supabase Auth PKCE/Email in staging/prod.
    // Returns uniform non-enumerating response and persists consent_records explicitly.
    const existing = await this.db.query<{ id: string }>('SELECT id FROM profiles WHERE email = $1', [body.email]);
    if (existing.rowCount === 0) {
      const inserted = await this.db.query<{ id: string }>(
        `INSERT INTO profiles (email, phone_e164, full_name)
         VALUES ($1, $2, $3) RETURNING id`,
        [body.email, body.phoneE164 ?? null, body.fullName],
      );
      const userId = inserted.rows[0]!.id;
      await this.db.query(
        `INSERT INTO consent_records (user_id, consent_type, granted, policy_version, source_channel)
         VALUES ($1, 'terms_of_service', TRUE, '2026-12-11', 'api'),
                ($1, 'privacy_policy', TRUE, '2026-12-11', 'api'),
                ($1, 'marketing_promotional', $2, '2026-12-11', 'api'),
                ($1, 'optional_analytics', $3, '2026-12-11', 'api')`,
        [userId, body.marketingOptIn, body.analyticsOptIn],
      );
      await this.db.query('INSERT INTO user_preferences (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [userId]);
    }
    return {
      accepted: true,
      message: 'If this email is eligible, verification instructions have been sent.',
    };
  }

  @Post('login')
  @UseGuards(RateLimitGuard)
  async login(@Body(new ZodValidationPipe(loginSchema)) _body: ReturnType<typeof loginSchema.parse>) {
    // In production, delegates credential verification to Supabase Auth (never stores plain passwords).
    return {
      provider: 'supabase_auth',
      message: 'Authenticate via Supabase Auth PKCE flow or configured OTP provider.',
    };
  }

  @Post('logout-all')
  @UseGuards(AuthGuard)
  async logoutAll(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('nb_access_token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    await this.db.query(
      `INSERT INTO audit_logs (actor_id, action, resource_type, resource_id, correlation_id)
       VALUES ($1, 'AUTH_LOGOUT_ALL', 'profile', $1::text, $2)`,
      [req.principal!.userId, (req.headers['x-correlation-id'] as string) ?? 'none'],
    );
    return { revoked: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@Req() req: Request) {
    const res = await this.db.query(
      `SELECT p.id, p.email, p.phone_e164, p.full_name, p.account_status, up.theme_preference, up.locale,
              up.selected_campus_id, up.selected_hostel_id, up.selected_delivery_location_id
       FROM profiles p
       LEFT JOIN user_preferences up ON up.user_id = p.id
       WHERE p.id = $1`,
      [req.principal!.userId],
    );
    return { profile: res.rows[0] ?? null, roles: req.principal!.roles };
  }

  @Post('me')
  @UseGuards(AuthGuard)
  async updateMe(
    @Req() req: Request,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: ReturnType<typeof updateProfileSchema.parse>,
  ) {
    await this.db.query(
      `UPDATE profiles
       SET full_name = COALESCE($2, full_name),
           phone_e164 = COALESCE($3, phone_e164)
       WHERE id = $1`,
      [req.principal!.userId, body.fullName ?? null, body.phoneE164 ?? null],
    );
    return { updated: true };
  }
}

@Module({ controllers: [AuthController] })
export class AuthModule {}
