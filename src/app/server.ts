import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { StatusResponse } from "./status-server/status";

@Injectable({
  providedIn: 'root'
})
export class DataServer {
  private apiUrl = "http://localhost:8080/api/status";

  constructor(private http: HttpClient) {}

  getDataJava(): Observable<StatusResponse> {
    return this.http.get<StatusResponse>(this.apiUrl)
  }
}
