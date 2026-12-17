import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Evaluate, EvaluateSummary} from '../models/evaluate';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/evaluates';

@Injectable({
  providedIn: 'root'
})
export class EvaluateService {

  constructor(private httpClient: HttpClient) {
  }

  // Admin xem toàn bộ đánh giá (mới nhất lên đầu)
  getAll(page: number, size: number): Observable<PageImpl<Evaluate>> {
    return this.httpClient.get<PageImpl<Evaluate>>(API_URL + '/get-all-evaluates', {params: {page, size}});
  }

  getByBook(idBook: number, page: number, size: number): Observable<PageImpl<Evaluate>> {
    return this.httpClient.get<PageImpl<Evaluate>>(API_URL + '/get-by-book', {params: {idBook, page, size}});
  }

  // Đánh giá của người đang đăng nhập cho 1 sách (null nếu chưa đánh giá)
  getMine(idBook: number): Observable<Evaluate | null> {
    return this.httpClient.get<Evaluate | null>(API_URL + '/my-evaluate', {params: {idBook}});
  }

  getSummary(idBook: number): Observable<EvaluateSummary> {
    return this.httpClient.get<EvaluateSummary>(API_URL + '/summary', {params: {idBook}});
  }

  evaluateBook(idBook: number, evaluateLevel: number): Observable<Evaluate> {
    return this.httpClient.post<Evaluate>(API_URL + '/add-new', {idBook, evaluateLevel});
  }

  deleteEvaluate(idEvaluate: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete', {params: {idEvaluate}});
  }
}
