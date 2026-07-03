import { signal, Component, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusData } from './status';
import { DataServer } from '../server';

@Component({
  selector: 'app-server',
  imports: [CommonModule],
  templateUrl: './server.html',
  styleUrl: './server.css',
})
export class ServerComponent {
  listData = signal<StatusData | null>(null);
  serverData?: StatusData;

  constructor(private dataService: DataServer) {
    afterNextRender(() => {
      console.log("API...");
      this.dataService.getDataJava().subscribe({
        next: (response: any) => {
          console.log('SUCESSO!:', response);
          this.listData.set(response.status);
          console.log('Dados no Signal:', this.listData());
        },
        error: (err) => {
          console.log('ERRO NA API:', err);
          this.listData.set(null);
        }
      });
    });
  } 
}
