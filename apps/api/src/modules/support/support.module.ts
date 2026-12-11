import { BadRequestException, Body, Controller, Get, Module, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { validateUploadMagicBytes } from '@nightbite/business-rules';
import { ALLOWED_SUPPORT_MIME_TYPES, createSupportTicketSchema } from '@nightbite/validation';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('support')
@UseGuards(AuthGuard)
export class SupportController {
  constructor(private readonly db: DatabaseService) {}

  @Get('tickets')
  async listMyTickets(@Req() req: Request) {
    const res = await this.db.query(
      `SELECT id, ticket_number AS "ticketNumber", category, subject, status, priority,
              ack_due_at AS "ackDueAt", resolution_due_at AS "resolutionDueAt", created_at AS "createdAt"
       FROM support_tickets
       WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [req.principal!.userId],
    );
    return { tickets: res.rows };
  }

  @Post('tickets')
  async createTicket(
    @Req() req: Request,
    @Body(new ZodValidationPipe(createSupportTicketSchema)) body: ReturnType<typeof createSupportTicketSchema.parse>,
  ) {
    const ticketNumber = `NB-TKT-${Date.now().toString().slice(-6)}`;
    return this.db.withTransaction(async (client) => {
      const tktRes = await client.query<{ id: string }>(
        `INSERT INTO support_tickets (ticket_number, user_id, order_id, category, subject)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [ticketNumber, req.principal!.userId, body.orderId ?? null, body.category, body.subject],
      );
      const ticketId = tktRes.rows[0]!.id;
      await client.query(
        `INSERT INTO support_messages (ticket_id, sender_id, sender_role, body)
         VALUES ($1, $2, 'CUSTOMER', $3)`,
        [ticketId, req.principal!.userId, body.message],
      );
      return {
        ticketId,
        ticketNumber,
        slaPolicy: { acknowledgementHours: 48, resolutionDays: 30 },
      };
    });
  }

  @Post('tickets/:ticketId/attachment-validate')
  validateAttachment(@Param('ticketId') ticketId: string, @Body() body: { mimeType: string; base64Sample: string }) {
    if (!ALLOWED_SUPPORT_MIME_TYPES.has(body.mimeType)) {
      throw new BadRequestException({ code: 'INVALID_ATTACHMENT_TYPE', message: 'Only JPEG, PNG, WEBP, or PDF files are allowed.' });
    }
    const bytes = Buffer.from(body.base64Sample, 'base64');
    if (!validateUploadMagicBytes(bytes, body.mimeType)) {
      throw new BadRequestException({ code: 'MAGIC_BYTE_MISMATCH', message: 'File content does not match declared MIME type.' });
    }
    return { valid: true, ticketId, storageBucket: process.env.STORAGE_BUCKET_PRIVATE ?? 'nightbite-private-docs' };
  }
}

@Module({ controllers: [SupportController] })
export class SupportModule {}
