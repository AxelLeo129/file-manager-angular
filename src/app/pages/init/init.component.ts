import { Component } from '@angular/core';
import { NavComponent } from '../../components/nav/nav.component';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-init',
  imports: [NavComponent, CommonModule],
  templateUrl: './init.component.html',
  styleUrl: './init.component.scss'
})
export class InitComponent {

  public sections: { src: string }[] = [
    { src: 'assets/img/inicio/clasica.png' },
    { src: 'assets/img/inicio/frost.png' },
    { src: 'assets/img/inicio/tona.png' },
    { src: 'assets/img/inicio/turbo-malta.png' }
  ];
  public currentIndex: number = 0;
  public spanish: string = 'https://firebasestorage.googleapis.com/v0/b/tona2025.firebasestorage.app/o/tona%2FTO%C3%91A%20ESPA%C3%91OL3.mp4?alt=media&token=92e567ef-bc82-4582-8b37-e3ef0aadf04e';
  public english: string = 'https://firebasestorage.googleapis.com/v0/b/tona2025.firebasestorage.app/o/tona%2FTO%C3%91A%20INGLES3.mp4?alt=media&token=e3aa957b-e3ef-4b63-9a18-1cfb60149f56';
  public videoUrl: string = '';

  constructor(private translate: TranslateService) { }

  ngOnInit(): void {
    this.setVideoByLanguage(this.translate.currentLang);

    // Detecta cambios de idioma en tiempo real
    this.translate.onLangChange.subscribe(lang => {
      this.setVideoByLanguage(lang.lang);
    });

    setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  setVideoByLanguage(lang: string) {
    this.videoUrl = lang.startsWith('es') ? this.spanish : this.english;
  }

  nextSlide(): void {
    this.currentIndex = (this.currentIndex + 1) % this.sections.length;
  }

  getOverlayOpacity(index: number): number {
    let diff = Math.abs(this.currentIndex - index);
    if (diff > this.sections.length / 2) {
      diff = this.sections.length - diff;
    }
    const maxDiff = 1;
    const opacity = Math.min(0.8, (diff / maxDiff) * 0.8);
    return opacity;
  }

}
