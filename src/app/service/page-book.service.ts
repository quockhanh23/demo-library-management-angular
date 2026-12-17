import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {PageBook} from '../models/page-book';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/page-books';

@Injectable({
  providedIn: 'root'
})
export class PageBookService {

  constructor(private httpClient: HttpClient) {
  }

  getByBook(idBook: number, page: number, size: number): Observable<PageImpl<PageBook>> {
    return this.httpClient.get<PageImpl<PageBook>>(API_URL + '/get-all-page-books', {params: {idBook, page, size}});
  }

  createPageBook(pageBook: PageBook): Observable<void> {
    return this.httpClient.post<void>(API_URL + '/add-new-page-books', pageBook);
  }

  // Backend nhận danh sách trang để sửa nhiều trang 1 lần; ở đây sửa từng trang
  updatePageBook(pageBook: PageBook): Observable<void> {
    return this.httpClient.put<void>(API_URL + '/update-page-books', [pageBook]);
  }

  deletePageBook(idPageBook: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete', {params: {idPageBook}});
  }
}
