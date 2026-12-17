// Một lượt xem sách; idMember rỗng nghĩa là khách chưa đăng nhập
export interface View {
  id?: number;
  idBook?: number;
  idMember?: number | null;
  createdAt?: string;
}
