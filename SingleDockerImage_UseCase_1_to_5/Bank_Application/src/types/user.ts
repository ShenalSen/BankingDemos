export type UserCredentials = {
    email: string;
    password: string;
};

export type User = {
    id?: string;
    username?: string;
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
    address: string;
    role?: "admin" | "user";
    apimRole?: "bank_user_role" | "bank_admin_role" | "bank_manager_role" | "bank_teller_role";
    createdAt?: Date;
    password?: string; 
};

export type UserUpdatePayload = {
    id: string;
    address: string;
    mobile: string;
    email: string;
}