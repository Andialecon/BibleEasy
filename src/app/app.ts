import { Component } from '@angular/core';
import { ReaderComponent } from './reader/reader.component'; // 👈 importa el componente hijo

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReaderComponent], 
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {}
