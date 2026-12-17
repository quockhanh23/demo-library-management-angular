import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';

// Hộp thoại xác nhận (dùng qua ConfirmService)
@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
})
export class DialogComponent {

  constructor(@Inject(MAT_DIALOG_DATA) public data: { message: string }) {
  }
}
