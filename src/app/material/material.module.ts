import {NgModule} from '@angular/core';
import {MatDialogModule} from '@angular/material/dialog';

// Giao diện dùng Bootstrap, từ Material chỉ cần hộp thoại xác nhận
@NgModule({
  exports: [MatDialogModule]
})
export class MaterialModule {
}
