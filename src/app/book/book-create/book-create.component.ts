import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {BookService} from '../../service/book.service';
import {CategoryService} from '../../service/category.service';
import {Book} from '../../models/book';
import {Category} from '../../models/category';
import {isInvalid} from '../../shared/utils';

// Form thêm sách; truyền [book] vào thì thành form sửa sách
@Component({
  selector: 'app-book-create',
  templateUrl: './book-create.component.html',
})
export class BookCreateComponent implements OnInit {

  readonly isInvalid = isInvalid;
  @Input() book?: Book;
  @Output() saved = new EventEmitter<void>();

  readonly currentYear = new Date().getFullYear();
  categories: Category[] = [];

  bookForm: FormGroup = this.formBuilder.group({
    title: ['', Validators.required],
    author: [''],
    publisher: [''],
    yearPublished: [null, [Validators.min(0), Validators.max(this.currentYear)]],
    idCategory: [null],
    coverPhoto: [''],
  });

  constructor(private bookService: BookService,
              private categoryService: CategoryService,
              private formBuilder: FormBuilder,
              private toastr: ToastrService) {
  }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(rs => this.categories = rs);
    if (this.book) {
      this.bookForm.patchValue({
        title: this.book.title,
        author: this.book.author,
        publisher: this.book.publisher,
        yearPublished: this.book.yearPublished || null,
        idCategory: this.book.idCategory ?? null,
        coverPhoto: this.book.coverPhoto,
      });
    }
  }

  save(): void {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      return;
    }
    const isEdit = !!this.book?.id;
    const request = this.book?.id
      ? this.bookService.updateBook(this.book.id, this.bookForm.value)
      : this.bookService.createBook(this.bookForm.value);
    request.subscribe(() => {
      this.toastr.success(isEdit ? 'Đã cập nhật sách' : 'Đã thêm sách mới');
      if (!isEdit) {
        this.bookForm.reset();
      }
      this.saved.emit();
    });
  }
}
