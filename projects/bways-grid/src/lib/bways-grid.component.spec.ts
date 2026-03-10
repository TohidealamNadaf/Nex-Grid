import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BwaysGridComponent } from './bways-grid.component';

describe('BwaysGridComponent', () => {
  let component: BwaysGridComponent;
  let fixture: ComponentFixture<BwaysGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BwaysGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BwaysGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
