export type HostEvent = {
  id: string;
  name: string;
  exchange_date: string;
  budget_min_cents: number | null;
  budget_max_cents: number | null;
  location: string | null;
  description: string | null;
  access_token: string;
  drawn_at: string | null;
  archived: boolean;
};

export type HostParticipant = { id: string; name: string; is_host: boolean };

export type DrawStatusItem = {
  participant_id: string;
  name: string;
  revealed: boolean;
};
