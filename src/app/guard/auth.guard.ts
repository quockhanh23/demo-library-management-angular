import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, UrlTree} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AuthService} from '../service/auth.service';

// Chặn trang cần đăng nhập; route có data: {admin: true} thì chỉ admin được vào
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService,
              private router: Router,
              private toastr: ToastrService) {
  }

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.authService.isLoggedIn()) {
      this.toastr.info('Vui lòng đăng nhập để tiếp tục');
      return this.router.createUrlTree(['/login']);
    }
    if (route.data['admin'] && !this.authService.isAdmin()) {
      this.toastr.warning('Bạn không có quyền truy cập trang này');
      return this.router.createUrlTree(['/books']);
    }
    return true;
  }
}
