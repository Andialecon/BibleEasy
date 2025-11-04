import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BibleService {
  constructor(private http: HttpClient) {}

  async getPassage(book: string, chapter: number, verse?: number) {
    const ref = verse ? `${book}+${chapter}:${verse.toString()}` : `${book}+${chapter}`;
    const url = `https://bible-api.com/${encodeURIComponent(ref)}`;
    return firstValueFrom(this.http.get(url));
  }
}
