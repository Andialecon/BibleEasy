import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BibleService } from '../bible.service';
import { Verse } from './bilble.interface';
import { HttpClient } from '@angular/common/http';
import { TranslateService } from './services/translate.service';

@Component({
  selector: 'app-reader',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reader.component.html',
  styleUrls: ['./reader.component.css']
})
export class ReaderComponent {

  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  books = [
    // Antiguo Testamento
    'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy',
    'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel',
    '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles',
    'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs',
    'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations',
    'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah',
    'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah',
    'Haggai', 'Zechariah', 'Malachi',

    // Nuevo Testamento
    'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans',
    '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
    'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
    '1 Timothy', '2 Timothy', 'Titus', 'Philemon',
    'Hebrews', 'James', '1 Peter', '2 Peter',
    '1 John', '2 John', '3 John', 'Jude', 'Revelation'
  ];

  chapters: number[] = [];
  book = 'john';
  chapter = 1;
  verse: number = 1;
  verses: Verse[] = [];
  text = '';
  loading = false;
  error = '';
  selectedText: string = '';
  translatedText: string = '';
  showPopover: boolean = false;
  translation = '';
  popoverTop: number = 0;
  popoverLeft: number = 0;
  currentVerse: number | null = null;

  constructor(private bible: BibleService, private translateService: TranslateService) {
    this.onBookChange(); // Inicializa los capítulos al inicio
  }

  ngOnInit() {
    // Solo si hay libros en la lista
    if (this.books && this.books.length > 0) {
      this.book = this.books[0]; // establece el primer libro como valor inicial
      this.onBookChange();       // carga capítulos del libro seleccionado
    }
  }

  onBookChange() {
    const bookChapters: Record<string, number> = {
      // Antiguo Testamento
      genesis: 50, exodus: 40, leviticus: 27, numbers: 36, deuteronomy: 34,
      joshua: 24, judges: 21, ruth: 4, '1 samuel': 31, '2 samuel': 24,
      '1 kings': 22, '2 kings': 25, '1 chronicles': 29, '2 chronicles': 36,
      ezra: 10, nehemiah: 13, esther: 10, job: 42, psalms: 150,
      proverbs: 31, ecclesiastes: 12, 'song of solomon': 8,
      isaiah: 66, jeremiah: 52, lamentations: 5, ezekiel: 48, daniel: 12,
      hosea: 14, joel: 3, amos: 9, obadiah: 1, jonah: 4, micah: 7,
      nahum: 3, habakkuk: 3, zephaniah: 3, haggai: 2, zechariah: 14, malachi: 4,

      // Nuevo Testamento
      matthew: 28, mark: 16, luke: 24, john: 21, acts: 28,
      romans: 16, '1 corinthians': 16, '2 corinthians': 13,
      galatians: 6, ephesians: 6, philippians: 4, colossians: 4,
      '1 thessalonians': 5, '2 thessalonians': 3,
      '1 timothy': 6, '2 timothy': 4, titus: 3, philemon: 1,
      hebrews: 13, james: 5, '1 peter': 5, '2 peter': 3,
      '1 john': 5, '2 john': 1, '3 john': 1, jude: 1, revelation: 22
    };

    const key = this.book.toLowerCase();
    const total = bookChapters[key] || 1;
    this.chapters = Array.from({ length: total }, (_, i) => i + 1);
    this.chapter = 1;
  }

  async loadPassage() {

    this.loading = true;
    this.error = '';
    this.text = '';

    try {
      const data: any = await this.bible.getPassage(this.book, this.chapter, this.verse);
      this.text = data.text;
      this.verses = data.verses;
    } catch {
      this.error = 'Error loading passage';
    } finally {
      this.loading = false;
    }

  }

  async findChapter() {

    this.loading = true;
    this.error = '';
    this.text = '';

    try {
      const data: any = await this.bible.getPassage(this.book, this.chapter);
      this.text = data.text;
      this.verses = data.verses;
      this.verse = 1;
      setTimeout(() => {
        if (this.scrollContainer) {
          const container = this.scrollContainer.nativeElement as HTMLElement;
          container.scrollTop = 0;
        }
      });
    } catch (error: any) {
      this.error = `Error loading passage ${error.message}`;
    } finally {
      this.loading = false;
    }

  }

  goToVerse(selectedVerse: number) {
    this.verse = selectedVerse;
    this.scrollToVerse(selectedVerse);
  }

  scrollToVerse(selectedVerse: number) {
    const container = this.scrollContainer.nativeElement as HTMLElement;
    const verseElement = container.querySelector(`#verse-${selectedVerse}`) as HTMLElement;

    if (verseElement && container) {
      // Calcula la posición relativa dentro del contenedor
      const offsetTop = verseElement.offsetTop - container.offsetTop;
      container.scrollTo({
        top: offsetTop - 50, // un pequeño margen
        behavior: 'smooth'
      });
    }
  }

  prev() {
    if (this.chapter > 1) {
      this.chapter--;
      this.loadPassage();
    }
  }

  next() {
    if (this.chapter < this.chapters.length) {
      this.chapter++;
      this.loadPassage();
    }
  }

  onTextSelect(event: MouseEvent, verseItem: Verse) {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;

    const selection = window.getSelection();
    if (selection && selection.toString().trim() !== '') {
      this.selectedText = selection.toString();
      this.showPopover = true;

      // Posición del popover relativa al contenedor
      const container = this.scrollContainer.nativeElement as HTMLElement;
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();

      this.popoverTop = targetRect.top - containerRect.top + container.scrollTop - 40; // arriba del versículo
      this.popoverLeft = targetRect.left - containerRect.left;

      this.currentVerse = verseItem.verse;
    } else {
      this.showPopover = false;
    }
  }

  copyText() {
    navigator.clipboard.writeText(this.selectedText);
    this.showPopover = false;
  }

  async translateText() {
    // Aquí podrías llamar a un API de traducción
    if (this.selectedText) {
      this.translatedText = await this.translateService.translate(this.selectedText, 'es');
      console.log('Texto traducido:', this.translatedText);
      alert(this.translatedText);
    }
    alert('Traduciendo: ' + this.selectedText);
    this.showPopover = false;
  }

  closePopover() {
    this.showPopover = false;
    this.currentVerse = null;
    this.selectedText = '';
  }
}
