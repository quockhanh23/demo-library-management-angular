export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'BANNED';
export type Role = 'ADMIN' | 'MEMBER';

export interface Member {
  id?: number;
  name?: string;
  password?: string;
  confirmPassword?: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  status?: MemberStatus;
  role?: Role;
  createdAt?: string;
  updatedAt?: string;
}
