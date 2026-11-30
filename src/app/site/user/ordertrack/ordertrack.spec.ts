import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ordertrack } from './ordertrack';

describe('Ordertrack', () => {
  let component: Ordertrack;
  let fixture: ComponentFixture<Ordertrack>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ordertrack],
    }).compileComponents();

    fixture = TestBed.createComponent(Ordertrack);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
