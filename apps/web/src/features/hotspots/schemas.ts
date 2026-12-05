import { z } from "zod";

export const approveSignalSchema = z.object({
  title_en: z.string().min(3, "English title must be at least 3 characters").optional(),
  title_bn: z.string().min(3, "বাংলা শিরোনাম কমপক্ষে ৩ অক্ষরের হতে হবে").optional(),
  body_en: z.string().min(10, "English advice must be at least 10 characters").optional(),
  body_bn: z.string().min(10, "বাংলা পরামর্শ বার্তা কমপক্ষে ১০ অক্ষরের হতে হবে").optional(),
});

export type ApproveSignalInput = z.infer<typeof approveSignalSchema>;

export const rejectSignalSchema = z.object({
  reason: z.string().min(3, "Please provide a valid administrative reason for rejection"),
});

export type RejectSignalInput = z.infer<typeof rejectSignalSchema>;

export const hotspotsFilterSchema = z.object({
  disease: z.string().optional(),
  weeks: z.number().int().min(4).max(12).default(4),
});

export type HotspotsFilterInput = z.infer<typeof hotspotsFilterSchema>;
