import {Component} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {MemberService} from '../../service/member.service';
import {isInvalid} from '../../shared/utils';

// Trang đăng ký tài khoản
@Component({
  selector: 'app-member-create',
  templateUrl: './member-create.component.html',
})
export class MemberCreateComponent {

  readonly isInvalid = isInvalid;
  registerForm: FormGroup = this.formBuilder.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });

  constructor(private formBuilder: FormBuilder,
              private memberService: MemberService,
              private router: Router,
              private toastr: ToastrService) {
  }

  register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    if (this.registerForm.value.password !== this.registerForm.value.confirmPassword) {
      this.toastr.error('Mật khẩu xác nhận không khớp');
      return;
    }
    this.memberService.createMember(this.registerForm.value).subscribe(() => {
      this.toastr.success('Đăng ký thành công, mời bạn đăng nhập');
      this.router.navigate(['/login']);
    });
  }
}
