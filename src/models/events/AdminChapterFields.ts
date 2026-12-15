import { type AdminChapterType } from "@/models/events/AdminChapterType";

export type AdminChapterFields = {
  type: AdminChapterType;
  occurredOn: string;
  place: string;
  body: string;
};
