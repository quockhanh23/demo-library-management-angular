// Thông tin phân trang backend trả về
export interface PageInfo {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PageImpl<T> {
  content: T[];
  page: PageInfo;
}
