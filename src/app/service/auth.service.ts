import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {CurrentUser, LoginResponse} from '../models/auth';

const API_URL = environment.apiUrl + '/auth';
const TOKEN_KEY = 'ACCESS_TOKEN';
const USER_KEY = 'CURRENT_USER';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Giữ sẵn trong bộ nhớ để không phải đọc localStorage mỗi lần vẽ lại giao diện
  private currentUser: CurrentUser | null = this.loadUser();
  private token: string | null = localStorage.getItem(TOKEN_KEY);

  constructor(private httpClient: HttpClient) {
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.httpClient.post<LoginResponse>(API_URL + '/login', {email, password})
      .pipe(tap(rs => this.saveLogin(rs)));
  }

  saveLogin(rs: LoginResponse): void {
    this.currentUser = {memberId: rs.memberId, name: rs.name, role: rs.role};
    this.token = rs.token;
    localStorage.setItem(TOKEN_KEY, rs.token);
    localStorage.setItem(USER_KEY, JSON.stringify(this.currentUser));
  }

  updateName(name: string): void {
    if (this.currentUser) {
      this.currentUser = {...this.currentUser, name};
      localStorage.setItem(USER_KEY, JSON.stringify(this.currentUser));
    }
  }

  logout(): void {
    this.currentUser = null;
    this.token = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  getToken(): string | null {
    return this.token;
  }

  getCurrentUser(): CurrentUser | null {
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.currentUser != null && this.token != null;
  }

  isAdmin(): boolean {
    return this.isLoggedIn() && this.currentUser?.role === 'ADMIN';
  }

  private loadUser(): CurrentUser | null {
    try {
      const json = localStorage.getItem(USER_KEY);
      return json ? JSON.parse(json) : null;
    } catch {
      return null;
    }
  }
}
