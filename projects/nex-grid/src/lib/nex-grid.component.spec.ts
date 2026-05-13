import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NexGridComponent } from './nex-grid.component';

describe('NexGridComponent', () => {
  let component: NexGridComponent;
  let fixture: ComponentFixture<NexGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NexGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NexGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
