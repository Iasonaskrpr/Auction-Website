import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { spawn } from 'child_process';

@Injectable()
export class TasksService implements OnModuleInit {
  private readonly logger = new Logger(TasksService.name);

  onModuleInit() {
    this.runRecommender();
  }
  // Runs every 12 hours so recomendations stay fresh
  @Cron(CronExpression.EVERY_12_HOURS)
  handleCron() {
    this.runRecommender();
  }

  private runRecommender() {
    this.logger.log('Running recommender job...');
    const python = spawn('python3', ['/home/jason/Website-data-analysis/Model.py']);

    python.stdout.on('data', (data) => {
      this.logger.log(`Python: ${data}`);
    });

    python.stderr.on('data', (data) => {
      this.logger.error(`Python error: ${data}`);
    });

    python.on('close', (code) => {
      this.logger.log(`Python process exited with code ${code}`);
    });
  }
}
