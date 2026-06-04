<<<<<<< HEAD
"# trading-fundraiser-collect" 
=======
# CardVault — Digital Trading Card Fundraiser

A polished MVP web platform for schools to **sell, trade, and track** digital collectible
cards of their athletes. Parents buy card "boxes," open animated packs, build a collection,
and trade cards safely with other families.

---

## 1. Project Overview
CardVault turns school sports rosters into premium digital collectibles. Families purchase
boxes (Stripe test mode), open cinematic animated packs, and trade cards through a
server-validated **atomic swap** engine. Admins upload card art and assemble school sets.

## 2. App Architecture
- **Frontend:** React + TypeScript + Tailwind CSS + Framer Motion.
- **Auth:** Supabase Auth (email/password, verification, password reset).
- **Database:** Supabase Postgres with Row Level Security (RLS).
- **Server logic:** Postgres functions (`open_pack`, `propose_trade`, `execute_trade`,
  `resolve_trade`) + a Supabase Edge Function (`create-order`) for mock checkout.
- **Storage:** Supabase Storage bucket `card-images` for admin uploads.

Routing flow: `App.tsx` → `Index.tsx` → `AppLayout.tsx` (landing vs. authenticated `AppShell`).

## 3. Frontend Setup
```bash
npm install
npm run dev
```
Key folders:
- `src/components/views/*` — Dashboard, BuyBox, PackOpening, Collection, TradeCenter, Profile, Admin.
- `src/contexts/AuthContext.tsx` — session + profile state.
- `src/lib/types.ts` — shared models + rarity metadata.

## 4. Backend Setup (Supabase / PostgreSQL)
Tables: `profiles`, `schools`, `cards`, `user_cards`, `orders`, `trades`.
A trigger auto-creates a `profiles` row on signup. RLS restricts orders/trades to the
owner (admins get broader read). To promote an admin:
```sql
update public.profiles set role='admin' where email='you@example.com';
```

## 5. Stripe Test Payment Setup
The `create-order` Edge Function records a `mockPaid` order and grants pack access instantly.
For real Stripe Elements test checkout, swap the mock insert for a PaymentIntent created via
the Payment Gateway (`/payments/payment-intents`) and confirm with `PaymentElement`.

## 6. Trade Logic — Atomic Swap
`propose_trade` locks both `user_cards` (`locked_for_trade=true`) and creates a `pending`
trade, refusing cards already in another pending trade (prevents double-trade).
`execute_trade` runs inside a single transaction using `SELECT ... FOR UPDATE` row locks:
1. Lock the trade + both cards.
2. Re-verify ownership (cancels if changed).
3. Swap `user_id` on both cards simultaneously.
4. Mark trade `accepted`, unlock cards, and cancel any conflicting pending trades.
This guarantees collections update **simultaneously** with no lost/duplicated cards.
Statuses: `pending`, `accepted`, `declined`, `cancelled`.

## 7. Admin Panel Setup
Admin tab appears for `role='admin'`. Upload card art (stored in `card-images`), assemble
school sets, view users & trades, and export collection stats as CSV.

## 8. Data Privacy Handling
Adult-managed accounts only. Minor/athlete data is stored with RLS-based access control,
card ownership is verified server-side, and trades are validated atomically. GDPR/CCPA
placeholders are surfaced in Profile → Privacy & Safety.

## 9. Deployment (Vercel)
1. Push to GitHub, import into Vercel.
2. Supabase URL/anon key are configured in `src/lib/supabase.ts`.
3. Deploy — Edge Functions live on Supabase; the SPA on Vercel.

## 10. Suggested MVP Timeline
- **Week 1:** Auth + dashboard + test box purchase
- **Week 2:** Pack-opening animations + collection tracking
- **Week 3:** Card-for-card trade + trade log
- **Week 4:** Admin upload + assemble sets + polish
- **Week 5:** QA + deployment

## 11. Future Roadmap
- Paid secondary marketplace
- Blockchain / smart-card ownership
- Automated school onboarding
- Mobile app wrapper
- Advanced analytics & reporting
>>>>>>> d6a23e1 (push code)
