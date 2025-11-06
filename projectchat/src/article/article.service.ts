

import { Injectable, Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ChatService } from '../chat/chat.service';

import { EventsGateway } from '../events/events.gateway';

@Processor('article-queue')
@Injectable()
export class ArticleService extends WorkerHost {
  private readonly logger = new Logger(ArticleService.name);

  constructor(
    private readonly chatService: ChatService,
    private readonly eventsGateway: EventsGateway,
  ) {
    super();
  }

  async process(job: Job<any>) {
    this.logger.log(
      `Processando Job ${job.id} (Tópico: ${job.data.topic})...`,
    );

    if (job.name === 'generate-article') {
      try {
        const topic = job.data.topic;
        if (!topic) {
          throw new Error('Tópico não encontrado no job.');
        }

        const articleText = await this.chatService.generateResponse(topic);
        this.logger.log(`Artigo gerado para o Job ${job.id} com sucesso!`);

        this.eventsGateway.server.emit('article-ready', {
          jobId: job.id,
          topic: topic,
          article: articleText,
        });

        return { status: 'concluído' };
      } catch (error) {
        this.logger.error(`Falha no Job ${job.id}: ${error.message}`);

       
        this.eventsGateway.server.emit('article-error', {
          jobId: job.id,
          error: error.message,
        });
        throw error;
      }
    }

    this.logger.warn(`Job ${job.id} com nome desconhecido: ${job.name}`);
    throw new Error(`Processador não implementado para ${job.name}`);
  }
}