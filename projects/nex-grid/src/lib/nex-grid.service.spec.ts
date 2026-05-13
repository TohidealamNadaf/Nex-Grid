import { TestBed } from '@angular/core/testing';

import { NexGridService } from './nex-grid.service';

describe('NexGridService', () => {
  let service: NexGridService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NexGridService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
