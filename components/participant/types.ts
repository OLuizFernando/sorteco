export type PublicEvent = {
  id: string;
  name: string;
  exchange_date: string;
  budget_min_cents: number | null;
  budget_max_cents: number | null;
  location: string | null;
  description: string | null;
  drawn: boolean;
  archived: boolean;
  december: boolean;
};

export type CustomInterest = { parent_slug: string; text: string };

export type PublicParticipant = {
  id: string;
  name: string;
  is_host: boolean;
  shirt_size: string | null;
  pants_size: string | null;
  shoe_size: string | null;
  notes: string | null;
  interests: Array<{ path: string; label: string }>;
  custom_interests: Array<CustomInterest & { parent_label: string }>;
};

export type PublicEventView = {
  event: PublicEvent;
  participants: PublicParticipant[];
};
