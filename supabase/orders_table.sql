create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id),
  size_selected text not null,
  quantity integer not null check (quantity > 0),
  total_amount numeric not null,
  shipping_address jsonb not null,
  status text not null default 'payment_pending',
  created_at timestamptz not null default now()
);

