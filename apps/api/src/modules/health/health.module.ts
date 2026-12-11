import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseService } from '../../common/db/database.module.js';

@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get('live')
  live() {
    return { status: 'ok', service: 'nightbite-api', timestamp: new Date().toISOString() };
  }

  @Get('ready')
  async ready() {
    await this.db.query('SELECT 1');
    return { status: 'ready', database: 'connected', timestamp: new Date().toISOString() };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
