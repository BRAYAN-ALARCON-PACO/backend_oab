import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Rol } from '../rol/entities/rol.entity';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { DatabaseSeedService } from './database-seed.service';

describe('DatabaseSeedService', () => {
  let service: DatabaseSeedService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DatabaseSeedService,
        { provide: getRepositoryToken(Rol), useValue: {} },
        { provide: getRepositoryToken(Administrador), useValue: {} },
        { provide: DataSource, useValue: {} },
        { provide: ConfigService, useValue: {} },
      ],
    }).compile();

    service = module.get<DatabaseSeedService>(DatabaseSeedService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
