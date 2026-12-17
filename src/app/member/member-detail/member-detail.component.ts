import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {switchMap} from 'rxjs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {MemberService} from '../../service/member.service';
import {TransactionService} from '../../service/transaction.service';
import {AuthService} from '../../service/auth.service';
import {Member} from '../../models/member';
import {Transaction} from '../../models/transaction';
import {PageImpl} from '../../models/page-impl';
import {isInvalid, trackById} from '../../shared/utils';

// Dùng cho 2 trang: /profile (hồ sơ của mình) và /detailMember/:id (admin xem thành viên)
@Component({
  selector: 'app-member-detail',
  templateUrl: './member-detail.component.html',
})
export class MemberDetailComponent implements OnInit {

  readonly isInvalid = isInvalid;
  readonly trackById = trackById;
  readonly transactionPageSize = 5;
  member?: Member;
  isSelf = false;
  transactionPage?: PageImpl<Transaction>;

  profileForm: FormGroup = this.formBuilder.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    avatar: [''],
  });

  passwordForm: FormGroup = this.formBuilder.group({
    oldPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });

  constructor(private route: ActivatedRoute,
              private memberService: MemberService,
              private transactionService: TransactionService,
              private authService: AuthService,
              private formBuilder: FormBuilder,
              private toastr: ToastrService) {
  }

  ngOnInit(): void {
    // switchMap: đổi sang thành viên khác thì bỏ kết quả của request cũ
    this.route.paramMap.pipe(switchMap(params => {
      const id = params.get('id');
      this.isSelf = !id || Number(id) === this.authService.getCurrentUser()?.memberId;
      if (this.isSelf) {
        this.loadTransactions(0);
      }
      return id ? this.memberService.getDetailMember(Number(id)) : this.memberService.getMe();
    })).subscribe(member => this.showMember(member));
  }

  updateProfile(): void {
    if (!this.member?.id) {
      return;
    }
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.memberService.updateMember(this.member.id, this.profileForm.value).subscribe(member => {
      this.showMember(member);
      if (this.isSelf && member.name) {
        this.authService.updateName(member.name);
      }
      this.toastr.success('Đã cập nhật thông tin');
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    if (this.passwordForm.value.newPassword !== this.passwordForm.value.confirmPassword) {
      this.toastr.error('Mật khẩu xác nhận không khớp');
      return;
    }
    this.memberService.changePassword(this.passwordForm.value).subscribe(rs => {
      // Token cũ hết hiệu lực, lưu token mới backend trả về
      this.authService.saveLogin(rs);
      this.passwordForm.reset();
      this.toastr.success('Đổi mật khẩu thành công');
    });
  }

  loadTransactions(page: number): void {
    this.transactionService.getMyTransactions(page, this.transactionPageSize)
      .subscribe(rs => this.transactionPage = rs);
  }

  private showMember(member: Member): void {
    this.member = member;
    this.profileForm.patchValue({
      name: member.name,
      email: member.email,
      phoneNumber: member.phoneNumber,
      avatar: member.avatar,
    });
  }
}
