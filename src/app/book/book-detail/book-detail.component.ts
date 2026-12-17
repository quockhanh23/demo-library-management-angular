import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {map, switchMap, tap} from 'rxjs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {BookService} from '../../service/book.service';
import {CategoryService} from '../../service/category.service';
import {EvaluateService} from '../../service/evaluate.service';
import {ViewService} from '../../service/view.service';
import {PageBookService} from '../../service/page-book.service';
import {AuthService} from '../../service/auth.service';
import {ConfirmService} from '../../service/confirm.service';
import {Book} from '../../models/book';
import {Evaluate, EvaluateSummary} from '../../models/evaluate';
import {PageBook} from '../../models/page-book';
import {PageImpl} from '../../models/page-impl';
import {isInvalid, trackById} from '../../shared/utils';

@Component({
  selector: 'app-book-detail',
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent implements OnInit {

  readonly evaluatePageSize = 5;
  readonly pageBookSize = 3;
  readonly levels = [1, 2, 3, 4, 5];
  readonly isInvalid = isInvalid;
  readonly trackById = trackById;

  bookId = 0;

  book?: Book;
  categoryName = '';
  views = 0;
  summary?: EvaluateSummary;
  evaluatePage?: PageImpl<Evaluate>;
  pageBookPage?: PageImpl<PageBook>;
  myRating = 0;
  showEditForm = false;
  // Ảnh bìa lỗi thì chỉ ẩn ảnh, không sửa book.coverPhoto (tránh lưu mất link khi admin sửa sách)
  coverError = false;

  pageForm: FormGroup = this.formBuilder.group({
    numberOfPages: [null, [Validators.required, Validators.min(1)]],
    content: ['', Validators.required],
  });

  // Sửa trang sách: mỗi lần chỉ sửa 1 trang
  editingPageId: number | null = null;
  editPageForm: FormGroup = this.formBuilder.group({
    numberOfPages: [null, [Validators.required, Validators.min(1)]],
    content: ['', Validators.required],
  });

  constructor(private route: ActivatedRoute,
              private router: Router,
              private bookService: BookService,
              private categoryService: CategoryService,
              private evaluateService: EvaluateService,
              private viewService: ViewService,
              private pageBookService: PageBookService,
              private confirmService: ConfirmService,
              private formBuilder: FormBuilder,
              private toastr: ToastrService,
              public authService: AuthService) {
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      // Đánh giá, trang sách chỉ cần id nên gọi song song với request lấy sách
      tap(id => this.loadBookData(id)),
      // switchMap: chuyển nhanh sang sách khác thì bỏ kết quả của sách cũ
      switchMap(id => this.bookService.getDetailBook(id))
    ).subscribe(book => this.showBook(book));
  }

  private loadBookData(id: number): void {
    this.bookId = id;
    this.book = undefined;
    this.showEditForm = false;
    this.myRating = 0;
    this.loadSummary();
    this.loadEvaluates(0);
    if (this.authService.isLoggedIn()) {
      this.loadMyRating();
      this.loadPages(0);
    }
  }

  private showBook(book: Book): void {
    this.book = book;
    this.coverError = false;
    this.categoryName = '';
    if (book.idCategory) {
      // Danh sách thể loại đã được CategoryService lưu sẵn nên không gọi lại API
      this.categoryService.getAll().subscribe(rs =>
        this.categoryName = rs.find(c => c.id === book.idCategory)?.type ?? '');
    }
    // Đếm lượt xem sau khi lấy chi tiết (lần xem này đã được backend ghi nhận)
    this.viewService.countByBook(book.id!).subscribe(rs => this.views = rs.views);
  }

  // ---------- Đánh giá ----------
  loadSummary(): void {
    this.evaluateService.getSummary(this.bookId).subscribe(rs => this.summary = rs);
  }

  loadEvaluates(page: number): void {
    this.evaluateService.getByBook(this.bookId, page, this.evaluatePageSize)
      .subscribe(rs => this.evaluatePage = rs);
  }

  // Số sao mình đã chấm cho sách này (0 = chưa đánh giá)
  loadMyRating(): void {
    this.evaluateService.getMine(this.bookId).subscribe(rs => this.myRating = rs?.evaluateLevel ?? 0);
  }

  rate(level: number): void {
    this.evaluateService.evaluateBook(this.bookId, level).subscribe(() => {
      this.myRating = level;
      this.toastr.success('Cảm ơn bạn đã đánh giá ' + level + ' sao');
      this.loadSummary();
      this.loadEvaluates(0);
    });
  }

  canDeleteEvaluate(evaluate: Evaluate): boolean {
    return this.authService.isAdmin() || evaluate.idMember === this.authService.getCurrentUser()?.memberId;
  }

  deleteEvaluate(evaluate: Evaluate): void {
    this.confirmService.confirm('Xóa đánh giá này?', () =>
      this.evaluateService.deleteEvaluate(evaluate.id!).subscribe(() => {
        this.toastr.success('Đã xóa đánh giá');
        if (evaluate.idMember === this.authService.getCurrentUser()?.memberId) {
          this.myRating = 0;
        }
        this.loadSummary();
        this.loadEvaluates(0);
      }));
  }

  // ---------- Trang sách ----------
  loadPages(page: number): void {
    this.editingPageId = null;
    this.pageBookService.getByBook(this.bookId, page, this.pageBookSize)
      .subscribe(rs => this.pageBookPage = rs);
  }

  startEditPage(pageBook: PageBook): void {
    this.editingPageId = pageBook.id ?? null;
    this.editPageForm.reset({numberOfPages: pageBook.numberOfPages, content: pageBook.content});
  }

  savePage(pageBook: PageBook): void {
    if (this.editPageForm.invalid) {
      this.editPageForm.markAllAsTouched();
      return;
    }
    this.pageBookService.updatePageBook({id: pageBook.id, ...this.editPageForm.value}).subscribe(() => {
      this.toastr.success('Đã cập nhật trang sách');
      // Số trang có thể đổi nên tải lại để giữ đúng thứ tự
      this.loadPages(this.pageBookPage?.page.number ?? 0);
    });
  }

  addPage(): void {
    if (this.pageForm.invalid) {
      this.pageForm.markAllAsTouched();
      return;
    }
    this.pageBookService.createPageBook({...this.pageForm.value, idBook: this.bookId}).subscribe(() => {
      this.toastr.success('Đã thêm trang sách');
      this.pageForm.reset();
      this.loadPages(this.pageBookPage?.page.number ?? 0);
    });
  }

  deletePage(pageBook: PageBook): void {
    this.confirmService.confirm('Xóa trang ' + pageBook.numberOfPages + '?', () =>
      this.pageBookService.deletePageBook(pageBook.id!).subscribe(() => {
        this.toastr.success('Đã xóa trang sách');
        this.loadPages(0);
      }));
  }

  // ---------- Sửa / xóa sách (admin) ----------
  onBookSaved(): void {
    this.showEditForm = false;
    this.bookService.getDetailBook(this.bookId).subscribe(book => this.showBook(book));
  }

  deleteBook(): void {
    if (!this.book?.id) {
      return;
    }
    const id = this.book.id;
    this.confirmService.confirm('Xóa sách "' + this.book.title + '"? Toàn bộ trang sách, đánh giá và lịch sử mượn của sách cũng bị xóa.', () =>
      this.bookService.deleteBook(id).subscribe(() => {
        this.toastr.success('Đã xóa sách');
        this.router.navigate(['/books']);
      }));
  }
}
