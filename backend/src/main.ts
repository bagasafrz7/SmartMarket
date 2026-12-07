import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefix global rute API
  app.setGlobalPrefix('api');

  // Validasi DTO global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Konfigurasi CORS untuk Frontend React Vite (mendukung banyak origin dipisahkan koma)
  const envOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      ...(envOrigins.length > 0 ? envOrigins : ['*']),
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Dokumentasi Swagger OpenAPI
  const config = new DocumentBuilder()
    .setTitle('SmartMarket Minimarket POS & Inventory API')
    .setDescription('Dokumentasi lengkap RESTful API sistem informasi minimarket, purchase order, dan kasir POS.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Backend SmartMarket API aktif di: http://localhost:${port}/api`);
  console.log(`📑 Dokumentasi Swagger API aktif di: http://localhost:${port}/api/docs`);
}
bootstrap();
