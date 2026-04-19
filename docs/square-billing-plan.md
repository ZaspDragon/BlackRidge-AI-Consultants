# Square Billing Plan

This app is better aligned with Square than Stripe because the target customers are local businesses buying setup, implementation, and monthly support.

## Goal

Use Square for:

- one-time setup fees
- recurring support subscriptions
- invoice-style local business billing
- payment-gated access to the client portal

Use Supabase for:

- auth
- customer/business records
- subscription status
- feature access control

## Recommended Plans

### Starter

- price: `$49/month`
- includes:
  - portal access
  - one core automation
  - monthly support

### Pro

- price: `$99/month`
- includes:
  - portal access
  - up to three automation systems
  - reporting dashboard
  - faster support

### Automation

- price: `$199/month`
- includes:
  - full portal access
  - multiple automations
  - KPI tracking
  - ongoing optimization support

### Optional One-Time Setup Fee

- examples:
  - `$149`
  - `$599`
  - custom quote

This fits local-service offers better than forcing everything into one recurring SaaS price.

## Data Model

Add these tables in Supabase.

### `plans`

- `id`
- `code`
- `name`
- `price_monthly`
- `square_plan_id`
- `square_variation_id`
- `is_active`

### `subscriptions`

- `id`
- `business_id`
- `plan_id`
- `status`
- `billing_provider`
- `square_customer_id`
- `square_subscription_id`
- `square_checkout_id`
- `started_at`
- `ends_at`
- `created_at`
- `updated_at`

### `payments`

- `id`
- `business_id`
- `subscription_id`
- `payment_type`
- `amount`
- `currency`
- `status`
- `square_payment_id`
- `square_order_id`
- `created_at`

## App Flow

### Signup Flow

1. User signs up with Supabase Auth.
2. Business row is created.
3. User enters portal in limited/free state.
4. Billing page shows available plans.

### Checkout Flow

1. User selects a plan.
2. App calls backend endpoint to create Square checkout.
3. Backend returns Square checkout URL.
4. User completes payment in Square.
5. Square webhook updates subscription/payment tables in Supabase.
6. App refreshes account status and unlocks paid features.

### Access Rules

#### Free / Unpaid

- can log in
- can view limited dashboard
- cannot use premium AI actions
- can see upgrade prompts

#### Paid

- full portal access
- tools unlocked
- future AI services enabled

## Required Backend Endpoints

These should not run directly in the browser because Square secrets must stay server-side.

### `POST /api/square/create-checkout`

Input:

- `businessId`
- `planCode`

Output:

- `checkoutUrl`

### `POST /api/square/webhook`

Receives:

- payment events
- subscription events
- invoice events

Updates:

- `subscriptions`
- `payments`
- optionally `businesses`

### `GET /api/billing/status`

Returns:

- current plan
- payment status
- next billing date
- whether premium features are unlocked

## UI Changes

Add these pages/components:

### Billing Page

- show plans
- show monthly pricing
- show optional setup fees
- `Pay with Square`

### Account Status Banner

- `Trial`
- `Active`
- `Past Due`
- `Canceled`

### Locked Feature States

- blur/disable premium actions until billing is active

## Suggested Implementation Order

1. Add `plans`, `subscriptions`, and `payments` tables.
2. Seed plans in Supabase.
3. Add billing page in the app.
4. Add backend route for Square checkout.
5. Add Square webhook route.
6. Gate portal features based on subscription status.
7. Re-enable proper RLS after billing flow is stable.

## Notes

- For local businesses, invoices and one-time setup payments may convert better than pure SaaS-only pricing.
- Square is strongest here when the offer feels like a managed service with recurring support.
- Keep the first version simple: one-time setup fee plus one recurring monthly plan is enough to start selling.
