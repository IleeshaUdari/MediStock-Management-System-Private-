export interface UpdateProfileRequestDto {
  first_name: string;
  last_name: string;
  phone?: string;
  nic_number?: string;
  date_of_birth?: string;
}

export interface ChangePasswordRequestDto {
  current_password: string;
  new_password: string;
}
