import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Book} from '../models/book';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/books';

@Injectable({
  providedIn: 'root'
})
export class BookService {

  constructor(private httpClient: HttpClient) {
  }

  // Tìm theo tên sách / tác giả và lọc theo thể loại (bỏ trống thì lấy tất cả)
  getAllBook(page: number, size: number, keyword = '', idCategory: number | null = null): Observable<PageImpl<Book>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (keyword.trim()) {
      params = params.set('keyword', keyword.trim());
    }
    if (idCategory != null) {
      params = params.set('idCategory', idCategory);
    }
    return this.httpClient.get<PageImpl<Book>>(API_URL + '/get-all-books', {params});
  }

  getDetailBook(bookId: number): Observable<Book> {
    return this.httpClient.get<Book>(API_URL + '/get-one', {params: {bookId}});
  }

  createBook(book: Book): Observable<void> {
    return this.httpClient.post<void>(API_URL + '/add-new-book', book);
  }

  updateBook(bookId: number, book: Book): Observable<void> {
    return this.httpClient.put<void>(API_URL + '/update-book', book, {params: {bookId}});
  }

  deleteBook(bookId: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete', {params: {bookId}});
  }
}
