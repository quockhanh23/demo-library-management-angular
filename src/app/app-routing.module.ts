import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AdminActionComponent} from './admin/admin-action/admin-action.component';
import {MemberDetailComponent} from './member/member-detail/member-detail.component';
import {MemberCreateComponent} from './member/member-create/member-create.component';
import {BookListComponent} from './book/book-list/book-list.component';
import {BookDetailComponent} from './book/book-detail/book-detail.component';
import {LoginComponent} from './auth/login/login.component';
import {AuthGuard} from './guard/auth.guard';

const routes: Routes = [
  {path: '', redirectTo: 'books', pathMatch: 'full'},
  {path: 'books', component: BookListComponent},
  {path: 'detailBook/:id', component: BookDetailComponent},
  {path: 'login', component: LoginComponent},
  {path: 'register', component: MemberCreateComponent},
  // Hồ sơ của người đang đăng nhập
  {path: 'profile', component: MemberDetailComponent, canActivate: [AuthGuard]},
  // Admin xem thông tin 1 thành viên
  {path: 'detailMember/:id', component: MemberDetailComponent, canActivate: [AuthGuard], data: {admin: true}},
  {path: 'admin', component: AdminActionComponent, canActivate: [AuthGuard], data: {admin: true}},
  {path: '**', redirectTo: 'books'},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
