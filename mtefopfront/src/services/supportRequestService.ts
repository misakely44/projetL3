export interface PendingSupport {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  speciality: string | null;
  status: "pending" | "active" | "rejected";
  created_at: string;
}
