import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {View} from '../models/view';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/views';

@Injectable({
  providedIn: 'root'
})
export class ViewService {

  constructor(private httpClient: HttpClient) {
  }

  countByBook(idBook: number): Observable<{ idBook: number, views: number }> {
    return this.httpClient.get<{ idBook: number, views: number }>(API_URL + '/count', {params: {idBook}});
  }

  // Admin xem lịch sử lượt xem (mới nhất lên đầu)
  getAll(page: number, size: number): Observable<PageImpl<View>> {
    return this.httpClient.get<PageImpl<View>>(API_URL + '/get-all-views', {params: {page, size}});
  }
}
