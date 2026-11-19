import { Role } from "@/lib/auth";

export interface StaffMemberRecord {
  id: string;
  user_id: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}
