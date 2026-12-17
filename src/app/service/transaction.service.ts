import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Transaction} from '../models/transaction';
import {PageImpl} from '../models/page-impl';

const API_URL = environment.apiUrl + '/transactions';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  constructor(private httpClient: HttpClient) {
  }

  getAll(page: number, size: number): Observable<PageImpl<Transaction>> {
    return this.httpClient.get<PageImpl<Transaction>>(API_URL + '/get-all-transactions', {params: {page, size}});
  }

  // Lịch sử mượn của người đang đăng nhập
  getMyTransactions(page: number, size: number): Observable<PageImpl<Transaction>> {
    return this.httpClient.get<PageImpl<Transaction>>(API_URL + '/my-transactions', {params: {page, size}});
  }

  createTransaction(memberId: number, bookId: number): Observable<void> {
    return this.httpClient.post<void>(API_URL + '/add-new', {memberId, bookId});
  }

  // Trả sách: ngày trả là thời điểm hiện tại
  returnBook(idTransaction: number): Observable<Transaction> {
    return this.httpClient.put<Transaction>(API_URL + '/update-transaction',
      {returnDate: new Date().toISOString()}, {params: {idTransaction}});
  }

  cancelTransaction(idTransaction: number): Observable<Transaction> {
    return this.httpClient.put<Transaction>(API_URL + '/update-transaction',
      {status: 'CANCELED'}, {params: {idTransaction}});
  }

  deleteTransaction(idTransaction: number): Observable<void> {
    return this.httpClient.delete<void>(API_URL + '/delete-hard', {params: {idTransaction}});
  }
}
