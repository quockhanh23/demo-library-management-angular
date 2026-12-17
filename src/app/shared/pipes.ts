import {Pipe, PipeTransform} from '@angular/core';

const LABELS: Record<string, string> = {
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Ngừng hoạt động',
  BANNED: 'Bị khóa',
  PROGRESS: 'Đang mượn',
  COMPLETED: 'Đã trả',
  CANCELED: 'Đã hủy',
  ADMIN: 'Quản trị viên',
  MEMBER: 'Thành viên',
};

// Đổi mã trạng thái / vai trò sang tiếng Việt: {{ member.status | label }}
@Pipe({name: 'label'})
export class LabelPipe implements PipeTransform {
  transform(value?: string | null): string {
    return value ? (LABELS[value] ?? value) : '';
  }
}

// Hiển thị điểm đánh giá dạng sao: {{ 3 | stars }} -> ★★★☆☆
@Pipe({name: 'stars'})
export class StarsPipe implements PipeTransform {
  transform(level?: number | null): string {
    const n = Math.max(0, Math.min(5, Math.round(level ?? 0)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }
}
