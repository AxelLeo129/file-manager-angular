import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFoldersComponent } from './admin-folders.component';

describe('AdminFoldersComponent', () => {
  let component: AdminFoldersComponent;
  let fixture: ComponentFixture<AdminFoldersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFoldersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
