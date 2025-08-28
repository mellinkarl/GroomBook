export type Role = "OWNER" | "GROOMER";

export type AuthUser = {
    id: string;
    name: string;
    role: Role;
    token?: string;
}