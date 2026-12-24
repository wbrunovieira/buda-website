export const PHONE = "+55 24 98821-0488";

export const whatsapp = (message: string) =>
  `https://wa.me/${PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
