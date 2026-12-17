import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AuthService} from '../service/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
})
export class HeaderComponent {

  constructor(public authService: AuthService,
              private router: Router,
              private toastr: ToastrService) {
  }

  logout(): void {
    this.authService.logout();
    this.toastr.success('Đã đăng xuất');
    this.router.navigate(['/books']);
  }
}
