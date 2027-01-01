import { z } from "zod";

const notificationIdSchema = z.string().trim().min(1).max(128);

export const markNotificationsReadPayloadSchema = z.object({
    ids: z.array(notificationIdSchema).optional(),
});
