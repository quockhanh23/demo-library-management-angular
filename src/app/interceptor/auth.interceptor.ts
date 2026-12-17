import {Injectable} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Router} from '@angular/router';
import {catchError, EMPTY, Observable} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {AuthService} from '../service/auth.service';

// Gắn token vào mọi request (nếu đã đăng nhập) và hiển thị lỗi chung bằng toast
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService,
              private router: Router,
              private toastr: ToastrService) {
  }

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();
    const request = token ? req.clone({setHeaders: {Authorization: `Bearer ${token}`}}) : req;

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && token) {
          // Token hết hạn hoặc không còn hiệu lực (bị khóa, đã đổi mật khẩu...)
          this.authService.logout();
          this.toastr.warning('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
          this.router.navigate(['/login']);
        } else if (error.status === 0) {
          this.toastr.error('Không kết nối được tới máy chủ');
        } else {
          this.toastr.error(error.error?.message || 'Có lỗi xảy ra');
        }
        // Lỗi đã được thông báo ở đây nên các component không cần tự xử lý lỗi
        return EMPTY;
      })
    );
  }
}
