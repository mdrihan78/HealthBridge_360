import { z } from "zod";

export const notificationItemSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  type: z.string(),
  title: z.any(),
  body: z.any(),
  data: z.record(z.string(), z.any()).nullable(),
  read_at: z.string().nullable(),
  created_at: z.string(),
});
