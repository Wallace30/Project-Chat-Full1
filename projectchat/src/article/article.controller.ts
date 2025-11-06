// src/article/article.controller.ts

import { Controller, Post, Body, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

// 1. Importe os validadores
import { IsString, IsNumber, IsNotEmpty } from 'class-validator';


class CreateArticleDto {
  
  @IsString()
  @IsNotEmpty()
  topic: string;

  @IsNumber()
  @IsNotEmpty()
  userId: number;
}

@Controller('article')
export class ArticleController {
  private readonly logger = new Logger(ArticleController.name);

  constructor(@InjectQueue('article-queue') private articleQueue: Queue) {}

  @Post('generate')
  async generateArticle(@Body() createArticleDto: CreateArticleDto) {
    const { topic } = createArticleDto;

    const job = await this.articleQueue.add(
      'generate-article',
      {
        topic: topic,
      },
      {
        removeOnComplete: true,
        removeOnFail: true,
      },
    );

    this.logger.log(`Job ${job.id} adicionado à fila para o tópico: ${topic}`);

    return {
      message: 'Solicitação de artigo recebida! Estamos processando.',
      jobId: job.id,
    };
  }
}