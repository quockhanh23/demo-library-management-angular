export interface Book {
  id?: number;
  title?: string;
  author?: string;
  publisher?: string;
  yearPublished?: number;
  available?: boolean;
  idCategory?: number | null;
  coverPhoto?: string;
  createdAt?: string;
  updatedAt?: string;
}
