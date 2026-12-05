import { z } from "zod";

export const followUpResponseSchema = z.object({
  outcome: z.enum(["improved", "same", "worse"]),
  note: z.string().max(1000, "Notes cannot exceed 1000 characters.").optional(),
});

export type FollowUpResponseFormValues = z.infer<typeof followUpResponseSchema>;
