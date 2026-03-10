import { TestBed } from '@angular/core/testing';

import { BwaysGridService } from './bways-grid.service';

describe('BwaysGridService', () => {
  let service: BwaysGridService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BwaysGridService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
