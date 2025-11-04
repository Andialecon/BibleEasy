import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface TranslationRequest {
    q: string;
    source: string;
    target: string;
    format: string;
}

interface TranslationResponse {
    translatedText: string;
}

@Injectable({
    providedIn: 'root'
})
export class TranslateService {

    private apiUrl = '/api/translate';

    constructor(private http: HttpClient) { }

    async translate(text: string, target = 'es', source = 'auto'): Promise<string> {

        const body: TranslationRequest = {
            q: text,
            source,
            target,
            format: 'text'
        };

        try {

            const res = await this.http.post<TranslationResponse>(
                this.apiUrl,
                body,
                { headers: { 'Content-Type': 'application/json' } }
            ).toPromise();

            return res?.translatedText || '';

        } catch (error: any) {
            console.error('Error translating text:', error);
            return '';
        }
    }

}
