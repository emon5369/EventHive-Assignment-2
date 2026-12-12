export interface RegisterUserInput {
    name: string;
    email: string;
    password: string;
    role?: "attendee" | "organizer";
}

export interface LoginUserInput {
    email: string;
    password: string;
}

export type UserRole = "attendee" | "organizer";