-- Automated Outreach Receipt Ledger & Kill-Switch Settings
-- Enforces hard database-level UNIQUE locks so Day 1 or any follow-up step can NEVER be double-sent.

create table if not exists public.outreach_send_receipts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  recipient_email text not null,
  cycle integer not null default 1,
  step_key text not null check (step_key in ('day1', 'day3', 'day5', 'day7')),
  status text not null check (status in ('claimed', 'sent', 'failed', 'skipped_replied', 'skipped_duplicate', 'skipped_bounced')),
  subject text,
  gmail_message_id text,
  in_reply_to text,
  error_message text,
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint outreach_receipts_lead_cycle_step_uq unique (lead_id, cycle, step_key)
);

create unique index if not exists outreach_receipts_email_cycle_step_uq
  on public.outreach_send_receipts (lower(recipient_email), cycle, step_key);

create index if not exists outreach_receipts_sent_at_idx
  on public.outreach_send_receipts (sent_at desc);

create table if not exists public.outreach_automation_settings (
  id text primary key default 'default',
  is_enabled boolean not null default false,
  send_new_day1 boolean not null default true,
  send_followups boolean not null default true,
  daily_day1_cap integer not null default 10,
  daily_total_cap integer not null default 25,
  window_start_hour integer not null default 8,
  window_end_hour integer not null default 13,
  min_spacing_minutes integer not null default 4,
  weekdays_only boolean not null default true,
  last_sent_at timestamptz,
  last_run_at timestamptz,
  last_run_summary text,
  updated_at timestamptz not null default now()
);

insert into public.outreach_automation_settings (id, is_enabled)
values ('default', false)
on conflict (id) do nothing;

-- Strict RLS: Admin / service_role ONLY (zero anon exposure)
alter table public.outreach_send_receipts enable row level security;
alter table public.outreach_automation_settings enable row level security;

drop policy if exists "Admin full access outreach_send_receipts" on public.outreach_send_receipts;
create policy "Admin full access outreach_send_receipts"
  on public.outreach_send_receipts
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "Admin full access outreach_automation_settings" on public.outreach_automation_settings;
create policy "Admin full access outreach_automation_settings"
  on public.outreach_automation_settings
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );
