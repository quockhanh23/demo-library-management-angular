import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Member} from '../models/member';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/admins';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  constructor(private httpClient: HttpClient) {
  }

  getAllMember(page: number, size: number): Observable<PageImpl<Member>> {
    return this.httpClient.get<PageImpl<Member>>(API_URL + '/get-all-members', {params: {page, size}});
  }

  changeStatusMember(idMember: number, status: string): Observable<void> {
    return this.httpClient.put<void>(API_URL + '/change-status', null, {params: {idMember, status}});
  }
}
