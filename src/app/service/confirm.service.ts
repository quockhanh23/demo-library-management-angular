import {Injectable} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {DialogComponent} from '../dialog/dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {

  constructor(private dialog: MatDialog) {
  }

  // Mở hộp thoại xác nhận, chỉ chạy action khi người dùng bấm "Đồng ý"
  confirm(message: string, action: () => void): void {
    this.dialog.open(DialogComponent, {data: {message}, width: '400px'})
      .afterClosed()
      .subscribe(ok => {
        if (ok) {
          action();
        }
      });
  }
}
