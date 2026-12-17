import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {BookService} from '../../service/book.service';
import {CategoryService} from '../../service/category.service';
import {AuthService} from '../../service/auth.service';
import {Book} from '../../models/book';
import {Category} from '../../models/category';
import {PageImpl} from '../../models/page-impl';
import {trackById} from '../../shared/utils';

@Component({
  selector: 'app-book-list',
  templateUrl: './book-list.component.html',
})
export class BookListComponent implements OnInit {

  readonly pageSize = 8;
  readonly trackById = trackById;
  page?: PageImpl<Book>;
  categories: Category[] = [];
  // id thể loại -> tên, tra nhanh khi hiển thị từng cuốn sách
  categoryNames = new Map<number, string>();
  showCreateForm = false;

  searchForm: FormGroup = this.formBuilder.group({
    keyword: [''],
    idCategory: [null],
  });

  constructor(private bookService: BookService,
              private categoryService: CategoryService,
              private formBuilder: FormBuilder,
              public authService: AuthService) {
  }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(rs => {
      this.categories = rs;
      this.categoryNames = new Map(rs.map(c => [c.id!, c.type ?? '']));
    });
    this.getAllBook(0);
  }

  // Điều kiện tìm kiếm đã bấm "Tìm"; chuyển trang dùng điều kiện này, không dùng chữ đang gõ dở
  private keyword = '';
  private idCategory: number | null = null;

  getAllBook(page: number): void {
    this.bookService.getAllBook(page, this.pageSize, this.keyword, this.idCategory)
      .subscribe(rs => this.page = rs);
  }

  search(): void {
    this.keyword = this.searchForm.value.keyword ?? '';
    this.idCategory = this.searchForm.value.idCategory;
    this.getAllBook(0);
  }

  onBookSaved(): void {
    this.showCreateForm = false;
    this.getAllBook(0);
  }
}
