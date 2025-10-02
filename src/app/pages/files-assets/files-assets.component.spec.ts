import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilesAssetsComponent } from './files-assets.component';

describe('FilesAssetsComponent', () => {
  let component: FilesAssetsComponent;
  let fixture: ComponentFixture<FilesAssetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilesAssetsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilesAssetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
