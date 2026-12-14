import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { rutaConPrefijoGlobal } from '../src/common/constants/api.constants';
import { configureNestApp } from '../src/config/configure-app';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureNestApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it(`${rutaConPrefijoGlobal('/')} (GET)`, () => {
    return request(app.getHttpServer())
      .get(rutaConPrefijoGlobal('/'))
      .expect(200)
      .expect('Hello World!');
  });
});
