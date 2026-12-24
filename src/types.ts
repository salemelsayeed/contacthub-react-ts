export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  category: "Personal" | "Work" | "Family" | "Other";
  favorite: boolean;
  emergency: boolean;
  avatar: string;
};

export type ContactForm = Omit<Contact, "id" | "favorite" | "emergency" | "avatar"> & {
  favorite: boolean;
  emergency: boolean;
  avatar: string;
};