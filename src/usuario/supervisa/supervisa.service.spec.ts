import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Supervisa } from './entities/supervisa.entity';
import { SupervisaService } from './supervisa.service';

describe('SupervisaService', () => {
  let service: SupervisaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupervisaService,
        { provide: getRepositoryToken(Supervisa), useValue: {} },
        { provide: DataSource, useValue: { transaction: jest.fn() } },
      ],
    }).compile();

    service = module.get<SupervisaService>(SupervisaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});