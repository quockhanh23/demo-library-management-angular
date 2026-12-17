import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Member} from '../models/member';
import {ChangePasswordRequest, LoginResponse} from '../models/auth';

const API_URL = environment.apiUrl + '/members';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  constructor(private httpClient: HttpClient) {
  }

  // Đăng ký tài khoản
  createMember(member: Member): Observable<void> {
    return this.httpClient.post<void>(API_URL + '/add-new-member', member);
  }

  getMe(): Observable<Member> {
    return this.httpClient.get<Member>(API_URL + '/me');
  }

  getDetailMember(memberId: number): Observable<Member> {
    return this.httpClient.get<Member>(API_URL + '/get-one', {params: {memberId}});
  }

  updateMember(idMember: number, member: Member): Observable<Member> {
    return this.httpClient.put<Member>(API_URL + '/update-member', member, {params: {idMember}});
  }

  // Đổi mật khẩu xong backend trả về token mới
  changePassword(request: ChangePasswordRequest): Observable<LoginResponse> {
    return this.httpClient.put<LoginResponse>(API_URL + '/change-password', request);
  }

  deleteMember(idMember: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete', {params: {idMember}});
  }
}
