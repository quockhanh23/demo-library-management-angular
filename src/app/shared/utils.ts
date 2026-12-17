import {AbstractControl} from '@angular/forms';
import {PageImpl} from '../models/page-impl';

// Ô nhập không hợp lệ và người dùng đã chạm vào -> tô đỏ
export function isInvalid(form: AbstractControl, name: string): boolean {
  const control = form.get(name);
  return !!control && control.invalid && control.touched;
}

// Trang cần tải lại sau khi xóa 1 dòng: xóa dòng cuối cùng của trang thì lùi về trang trước
export function pageAfterDelete(page?: PageImpl<unknown>): number {
  if (!page) {
    return 0;
  }
  return page.content.length === 1 && page.page.number > 0 ? page.page.number - 1 : page.page.number;
}

// Dùng cho *ngFor: Angular chỉ vẽ lại phần tử thay đổi thay vì vẽ lại cả danh sách
export function trackById(index: number, item: { id?: number }): number | undefined {
  return item.id;
}
