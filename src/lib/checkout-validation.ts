import { z } from "zod";

export const shippingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  address: z.string().trim().min(5, "Enter your street address"),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().min(2, "Enter your state"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
});

export const cardSchema = z.object({
  cardName: z.string().trim().min(2, "Enter the name on the card"),
  cardNumber: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^\d{16}$/, "Enter a 16-digit card number")),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY")
    .refine((v) => {
      const [m, y] = v.split("/").map(Number);
      if (!m || y === undefined) return false;
      return new Date(2000 + y, m) > new Date();
    }, "Card has expired"),
  cvv: z.string().regex(/^\d{3}$/, "3 digits"),
});
