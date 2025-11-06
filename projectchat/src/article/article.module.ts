

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';
import { ChatModule } from '../chat/chat.module';

import { EventsGateway } from '../events/events.gateway';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'article-queue',
    }),
    ChatModule,
  ],
  controllers: [ArticleController],
  providers: [ArticleService, EventsGateway],
})
export class ArticleModule {}