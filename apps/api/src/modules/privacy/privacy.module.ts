import { Body, Controller, Get, Module, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { accountDeletionRequestSchema, updatePreferencesSchema } from '@nightbite/validation';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('privacy')
@UseGuards(AuthGuard)
export class PrivacyController {
  constructor(private readonly db: DatabaseService) {}

  @Get('export')
  async exportMyData(@Req() req: Request) {
    const userId = req.principal!.userId;
    const [profile, prefs, consents, orders] = await Promise.all([
      this.db.query(`SELECT id, email, phone_e164, full_name, created_at FROM profiles WHERE id = $1`, [userId]),
      this.db.query(`SELECT theme_preference, locale FROM user_preferences WHERE user_id = $1`, [userId]),
      this.db.query(`SELECT consent_type, granted, policy_version, recorded_at FROM consent_records WHERE user_id = $1`, [userId]),
      this.db.query(`SELECT order_number, order_status, total_payable_paise, created_at FROM orders WHERE customer_id = $1`, [userId]),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      profile: profile.rows[0] ?? null,
      preferences: prefs.rows[0] ?? null,
      consents: consents.rows,
      orders: orders.rows,
    };
  }

  @Post('preferences')
  async syncPreferences(
    @Req() req: Request,
    @Body(new ZodValidationPipe(updatePreferencesSchema)) body: ReturnType<typeof updatePreferencesSchema.parse>,
  ) {
    await this.db.query(
      `INSERT INTO user_preferences (user_id, theme_preference, locale, selected_campus_id, selected_hostel_id, selected_delivery_location_id)
       VALUES ($1, COALESCE($2, 'system'), COALESCE($3, 'en-IN'), $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE
       SET theme_preference = COALESCE($2, user_preferences.theme_preference),
           locale = COALESCE($3, user_preferences.locale),
           selected_campus_id = COALESCE($4, user_preferences.selected_campus_id),
           selected_hostel_id = COALESCE($5, user_preferences.selected_hostel_id),
           selected_delivery_location_id = COALESCE($6, user_preferences.selected_delivery_location_id)`,
      [
        req.principal!.userId,
        body.themePreference ?? null,
        body.locale ?? null,
        body.selectedCampusId ?? null,
        body.selectedHostelId ?? null,
        body.selectedDeliveryLocationId ?? null,
      ],
    );
    return { updated: true };
  }

  @Post('account-deletion')
  async requestAccountDeletion(
    @Req() req: Request,
    @Body(new ZodValidationPipe(accountDeletionRequestSchema)) body: ReturnType<typeof accountDeletionRequestSchema.parse>,
  ) {
    const userId = req.principal!.userId;
    return this.db.withTransaction(async (client) => {
      await client.query(
        `INSERT INTO account_deletion_requests (user_id, request_channel, verification_method, status)
         VALUES ($1, $2, 'authenticated_session_phrase', 'PENDING_CHECK')`,
        [userId, body.channel],
      );
      await client.query(`SELECT fn_execute_account_deletion($1)`, [userId]);
      return {
        deleted: true,
        message: 'Personal data deleted/anonymized, sessions revoked, and non-tax storage queued for purge.',
      };
    });
  }
}

@Module({ controllers: [PrivacyController] })
export class PrivacyModule {}
