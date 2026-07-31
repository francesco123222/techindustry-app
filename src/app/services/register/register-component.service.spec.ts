import { TestBed } from '@angular/core/testing';

import { RegisterComponentService } from './register-component.service';

describe('RegisterComponentService', () => {
  let service: RegisterComponentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RegisterComponentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
