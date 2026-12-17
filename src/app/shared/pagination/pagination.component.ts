import {Component, EventEmitter, Input, OnChanges, Output} from '@angular/core';
import {PageInfo} from '../../models/page-impl';

// Thanh phân trang dùng chung, hiển thị theo đúng dữ liệu trang backend trả về
@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
})
export class PaginationComponent implements OnChanges {

  @Input() page?: PageInfo;
  @Output() pageChange = new EventEmitter<number>();

  pageNumbers: number[] = [];

  ngOnChanges(): void {
    this.pageNumbers = [];
    if (!this.page) {
      return;
    }
    // Hiện tối đa 5 số trang quanh trang hiện tại
    const start = Math.max(0, Math.min(this.page.number - 2, this.page.totalPages - 5));
    const end = Math.min(this.page.totalPages, start + 5);
    for (let i = start; i < end; i++) {
      this.pageNumbers.push(i);
    }
  }

  goTo(pageNumber: number): void {
    if (this.page && pageNumber >= 0 && pageNumber < this.page.totalPages && pageNumber !== this.page.number) {
      this.pageChange.emit(pageNumber);
    }
  }
}
