import { z } from "zod";

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(100, { message: "Name must be under 100 characters." }),
});

export type ProfileUpdateFormValues = z.infer<typeof profileUpdateSchema>;

export const passwordChangeSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters." })
      .max(72, { message: "Password must be under 72 characters." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type PasswordChangeFormValues = z.infer<typeof passwordChangeSchema>;

export const alertSubscriptionSchema = z.object({
  areaCode: z.string().min(1, { message: "Please select an upazila or district." }),
  email: z.boolean(),
  inApp: z.boolean(),
  enabled: z.boolean(),
  optOutDiseases: z.array(z.string()),
});

export type AlertSubscriptionFormValues = z.infer<typeof alertSubscriptionSchema>;
