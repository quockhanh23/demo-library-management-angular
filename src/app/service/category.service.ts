import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, of, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {Category} from '../models/category';

const API_URL = environment.apiUrl + '/categories';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  // Thể loại ít thay đổi nên chỉ tải 1 lần, thêm / sửa / xóa thì tải lại
  private cache: Category[] | null = null;

  constructor(private httpClient: HttpClient) {
  }

  getAll(): Observable<Category[]> {
    if (this.cache) {
      return of(this.cache);
    }
    return this.httpClient.get<Category[]>(API_URL + '/get-all').pipe(tap(rs => this.cache = rs));
  }

  createCategory(category: Category): Observable<void> {
    return this.httpClient.post<void>(API_URL + '/add-new', category).pipe(tap(() => this.cache = null));
  }

  updateCategory(idCategory: number, category: Category): Observable<void> {
    return this.httpClient.put<void>(API_URL + '/update', category, {params: {idCategory}})
      .pipe(tap(() => this.cache = null));
  }

  deleteCategory(idCategory: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete', {params: {idCategory}})
      .pipe(tap(() => this.cache = null));
  }
}
