import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponetePrueba } from './componete-prueba';

describe('ComponetePrueba', () => {
  let component: ComponetePrueba;
  let fixture: ComponentFixture<ComponetePrueba>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComponetePrueba]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComponetePrueba);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
