export interface ContactMessageRequestDto {
  full_name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}

export interface ContactMessageResponseDto {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  created_at: string;
}
