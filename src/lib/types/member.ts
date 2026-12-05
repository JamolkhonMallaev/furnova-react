import { CustomerStatus, CustomerType } from "../enums/member.enum";

export interface Customer {
  _id: string;
  customerType: CustomerType;
  status: CustomerStatus;
  name: string;
  phone: string;
  password?: string;
  address?: string;
  description?: string;
  image?: string;
  points: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberInput {
  customerType?: CustomerType;
  status?: CustomerStatus;
  name: string;
  phone: string;
  password: string;
  address?: string;
  description?: string;
  image?: string;
  points?: number;
}

export interface LoginInput {
  name: string;
  password: string;
}

export interface CustomerUpdateInput {
  name?: string;
  phone?: string;
  password?: string;
  address?: string;
  description?: string;
  image?: string | File;
}
