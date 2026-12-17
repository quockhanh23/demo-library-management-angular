import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {AdminService} from '../../service/admin.service';
import {MemberService} from '../../service/member.service';
import {CategoryService} from '../../service/category.service';
import {TransactionService} from '../../service/transaction.service';
import {ConfirmService} from '../../service/confirm.service';
import {EvaluateService} from '../../service/evaluate.service';
import {ViewService} from '../../service/view.service';
import {Member, MemberStatus} from '../../models/member';
import {Category} from '../../models/category';
import {Transaction} from '../../models/transaction';
import {Evaluate} from '../../models/evaluate';
import {View} from '../../models/view';
import {PageImpl} from '../../models/page-impl';
import {finalize} from 'rxjs';
import {isInvalid, pageAfterDelete, trackById} from '../../shared/utils';

type AdminTab = 'members' | 'categories' | 'transactions' | 'evaluates' | 'views';

// Trang quản trị: thành viên, thể loại, mượn / trả sách, đánh giá, lượt xem
@Component({
  selector: 'app-admin-action',
  templateUrl: './admin-action.component.html',
})
export class AdminActionComponent implements OnInit {

  readonly isInvalid = isInvalid;
  readonly trackById = trackById;
  readonly pageSize = 10;
  readonly statuses = ['ACTIVE', 'INACTIVE', 'BANNED'];
  tab: AdminTab = 'members';

  memberPage?: PageImpl<Member>;
  categories: Category[] = [];
  transactionPage?: PageImpl<Transaction>;
  evaluatePage?: PageImpl<Evaluate>;
  viewPage?: PageImpl<View>;

  categoryForm: FormGroup = this.formBuilder.group({
    type: ['', Validators.required],
  });
  editingCategoryId: number | null = null;
  editingCategoryType = new FormControl('', Validators.required);

  transactionForm: FormGroup = this.formBuilder.group({
    memberId: [null, [Validators.required, Validators.min(1)]],
    bookId: [null, [Validators.required, Validators.min(1)]],
  });

  constructor(private adminService: AdminService,
              private memberService: MemberService,
              private categoryService: CategoryService,
              private transactionService: TransactionService,
              private confirmService: ConfirmService,
              private evaluateService: EvaluateService,
              private viewService: ViewService,
              private formBuilder: FormBuilder,
              private toastr: ToastrService) {
  }

  ngOnInit(): void {
    this.selectTab('members');
  }

  // Chỉ tải dữ liệu của tab đang mở (mỗi lần mở tab thì lấy dữ liệu mới nhất)
  selectTab(tab: AdminTab): void {
    this.tab = tab;
    if (tab === 'members') {
      this.loadMembers(0);
    } else if (tab === 'categories') {
      this.loadCategories();
    } else if (tab === 'transactions') {
      this.loadTransactions(0);
    } else if (tab === 'evaluates') {
      this.loadEvaluates(0);
    } else {
      this.loadViews(0);
    }
  }

  // ---------- Thành viên ----------
  loadMembers(page: number): void {
    this.adminService.getAllMember(page, this.pageSize).subscribe(rs => this.memberPage = rs);
  }

  changeStatus(member: Member, select: HTMLSelectElement): void {
    const status = select.value as MemberStatus;
    let saved = false;
    this.adminService.changeStatusMember(member.id!, status).pipe(
      // Lỗi (đã báo bằng toast ở interceptor) -> đưa ô chọn về trạng thái cũ
      finalize(() => {
        if (!saved) {
          select.value = member.status!;
        }
      })
    ).subscribe(() => {
      saved = true;
      member.status = status;
      this.toastr.success('Đã cập nhật trạng thái của ' + member.name);
    });
  }

  deleteMember(member: Member): void {
    this.confirmService.confirm('Xóa thành viên ' + member.name + '? Lịch sử mượn, đánh giá của thành viên cũng bị xóa.', () =>
      this.memberService.deleteMember(member.id!).subscribe(() => {
        this.toastr.success('Đã xóa thành viên');
        this.loadMembers(pageAfterDelete(this.memberPage));
      }));
  }

  // ---------- Thể loại ----------
  loadCategories(): void {
    this.categoryService.getAll().subscribe(rs => this.categories = rs);
  }

  addCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }
    this.categoryService.createCategory(this.categoryForm.value).subscribe(() => {
      this.toastr.success('Đã thêm thể loại');
      this.categoryForm.reset();
      this.loadCategories();
    });
  }

  startEditCategory(category: Category): void {
    this.editingCategoryId = category.id ?? null;
    this.editingCategoryType.setValue(category.type);
  }

  saveCategory(category: Category): void {
    if (this.editingCategoryType.invalid) {
      return;
    }
    this.categoryService.updateCategory(category.id!, {type: this.editingCategoryType.value}).subscribe(() => {
      this.toastr.success('Đã cập nhật thể loại');
      this.editingCategoryId = null;
      this.loadCategories();
    });
  }

  deleteCategory(category: Category): void {
    this.confirmService.confirm('Xóa thể loại "' + category.type + '"?', () =>
      this.categoryService.deleteCategory(category.id!).subscribe(() => {
        this.toastr.success('Đã xóa thể loại');
        this.loadCategories();
      }));
  }

  // ---------- Mượn / trả sách ----------
  loadTransactions(page: number): void {
    this.transactionService.getAll(page, this.pageSize).subscribe(rs => this.transactionPage = rs);
  }

  createTransaction(): void {
    if (this.transactionForm.invalid) {
      this.transactionForm.markAllAsTouched();
      return;
    }
    const {memberId, bookId} = this.transactionForm.value;
    this.transactionService.createTransaction(memberId, bookId).subscribe(() => {
      this.toastr.success('Đã tạo phiếu mượn');
      this.transactionForm.reset();
      this.loadTransactions(0);
    });
  }

  returnBook(transaction: Transaction): void {
    this.transactionService.returnBook(transaction.id!).subscribe(() => {
      this.toastr.success('Đã ghi nhận trả sách');
      this.loadTransactions(this.transactionPage?.page.number ?? 0);
    });
  }

  cancelTransaction(transaction: Transaction): void {
    this.confirmService.confirm('Hủy phiếu mượn #' + transaction.id + '?', () =>
      this.transactionService.cancelTransaction(transaction.id!).subscribe(() => {
        this.toastr.success('Đã hủy phiếu mượn');
        this.loadTransactions(this.transactionPage?.page.number ?? 0);
      }));
  }

  deleteTransaction(transaction: Transaction): void {
    this.confirmService.confirm('Xóa vĩnh viễn phiếu mượn #' + transaction.id + '?', () =>
      this.transactionService.deleteTransaction(transaction.id!).subscribe(() => {
        this.toastr.success('Đã xóa phiếu mượn');
        this.loadTransactions(pageAfterDelete(this.transactionPage));
      }));
  }

  // ---------- Đánh giá ----------
  loadEvaluates(page: number): void {
    this.evaluateService.getAll(page, this.pageSize).subscribe(rs => this.evaluatePage = rs);
  }

  deleteEvaluate(evaluate: Evaluate): void {
    this.confirmService.confirm('Xóa đánh giá #' + evaluate.id + '?', () =>
      this.evaluateService.deleteEvaluate(evaluate.id!).subscribe(() => {
        this.toastr.success('Đã xóa đánh giá');
        this.loadEvaluates(pageAfterDelete(this.evaluatePage));
      }));
  }

  // ---------- Lượt xem ----------
  loadViews(page: number): void {
    this.viewService.getAll(page, this.pageSize).subscribe(rs => this.viewPage = rs);
  }
}
