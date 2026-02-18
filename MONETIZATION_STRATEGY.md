# Document Separator - Monetization Strategy

## Current Status: Free Beta Version

The application currently has **no authentication** and is completely free to use. This allows you to:
- Test with real documents immediately
- Share with colleagues for feedback
- Gather testimonials and use cases
- Build case studies

---

## Monetization Options (When Ready)

### **Option 1: Usage-Based Limits (Recommended Start)**

**How it works:**
- Free tier: 5 documents per month (or 3 lifetime for true free users)
- After limit, user must pay to continue
- Simple meter in UI: "2 of 5 documents remaining this month"

**Implementation:**
1. Add simple user accounts (email only, no password initially)
2. Track usage in Supabase database
3. Show usage counter in UI
4. When limit reached, show payment modal with Stripe link
5. After payment, increment their limit or give unlimited access

**Pros:**
- Easy to implement
- Low barrier to entry (users can try before buying)
- Clear value proposition (they see it working first)

**Cons:**
- Requires basic auth to track users
- Need to handle "free tier abuse" (multiple emails)

**Pricing Example:**
- Free: 3 documents
- Basic: $19/month for 50 documents
- Pro: $49/month for unlimited documents + templates

---

### **Option 2: Stripe Checkout Integration**

**How it works:**
- User clicks "Process Document" → Payment modal appears
- Redirects to Stripe checkout page
- After successful payment, Stripe webhook notifies your database
- User is redirected back with access enabled

**Implementation:**
1. Create Stripe product and pricing
2. Generate Stripe checkout session when user tries to process
3. Set up webhook to listen for successful payments
4. Store payment status in Supabase
5. Check payment status before allowing document processing

**Pros:**
- Industry standard, secure payment processing
- Handles subscriptions automatically
- Professional customer experience

**Cons:**
- Requires Stripe account setup
- 2.9% + $0.30 per transaction fee
- More complex implementation

**Code Structure:**
```typescript
// When user clicks "Extract Documents"
const handlePayment = async () => {
  const response = await fetch('/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      priceId: 'price_xxx', // Stripe price ID
      userEmail: user.email,
    }),
  });

  const { url } = await response.json();
  window.location.href = url; // Redirect to Stripe
};
```

**Pricing Example:**
- One-time: $29 for 50 documents
- Monthly: $39/month unlimited
- Annual: $399/year (save $70)

---

### **Option 3: License Key System**

**How it works:**
- You sell license keys via Stripe, PayPal, email invoice, etc.
- User enters license key in app
- App validates key against database
- If valid, user gets access

**Implementation:**
1. Generate unique license keys (UUID or custom format)
2. Store keys in database with status (active/inactive/used)
3. Add "Enter License Key" modal in UI
4. Validate key against database
5. Store validated key in user's browser (localStorage)

**Pros:**
- Simple to implement
- You control the sales process completely
- Good for B2B sales (invoice-based)
- No ongoing payment processing fees (use Stripe invoices)

**Cons:**
- Manual sales process initially
- Keys can be shared (need to implement activation limits)
- Need to build key management system

**Pricing Example:**
- Single License: $99 one-time (unlimited use)
- Business License: $299 one-time (5 users)
- Enterprise: Custom pricing with support

---

### **Option 4: Simple Payment Link**

**How it works:**
- Create static Stripe payment link or PayPal button
- User makes payment via link
- They email you confirmation
- You manually enable their access in database
- Good for MVP/early stage

**Implementation:**
1. Create Stripe payment link
2. Add "Purchase Access" button with link
3. User emails receipt to you
4. You add their email to "paid_users" table
5. App checks if email is in paid list

**Pros:**
- Literally 5 minutes to set up
- No code changes needed
- Full control over who pays

**Cons:**
- Completely manual
- Doesn't scale beyond 10-20 users
- No automation

**Pricing Example:**
- $49 one-time payment for lifetime access

---

## Recommended Path Forward

### **Phase 1: Free Beta (Current)**
- Duration: 2-4 weeks
- Goal: Get 10+ users testing
- Gather feedback and testimonials
- Track how many documents people process

### **Phase 2: Soft Launch with Usage Limits**
- Duration: 1-2 months
- Add simple email-only accounts (no password)
- Implement: "5 free documents, then pay"
- Price: $29 one-time for 50 documents
- Use simple Stripe payment link

### **Phase 3: Full Launch with Subscriptions**
- Duration: Ongoing
- Add proper authentication
- Implement Stripe subscriptions
- Tiered pricing: Basic ($19/mo), Pro ($49/mo)
- Add Pro features (templates, batch processing)

### **Phase 4: Enterprise Sales**
- Target: Signing services with 10+ agents
- Price: $999-2,499/year for company-wide license
- Custom features: White-label, API access, priority support

---

## Technical Implementation for Stripe (When Ready)

### 1. Environment Variables
```env
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### 2. Supabase Database Schema
```sql
create table payment_records (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  stripe_customer_id text,
  stripe_payment_id text,
  amount_paid integer not null,
  documents_purchased integer default 50,
  documents_used integer default 0,
  status text default 'active', -- active, expired, refunded
  created_at timestamptz default now(),
  expires_at timestamptz
);

create table usage_tracking (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  filename text,
  documents_extracted integer,
  processed_at timestamptz default now()
);
```

### 3. Stripe Edge Function
```typescript
// supabase/functions/create-checkout-session/index.ts
import Stripe from 'npm:stripe@14.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

Deno.serve(async (req) => {
  const { priceId, userEmail } = await req.json();

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: userEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${req.headers.get('origin')}/success`,
    cancel_url: `${req.headers.get('origin')}/`,
  });

  return new Response(JSON.stringify({ url: session.url }));
});
```

### 4. Webhook Handler
```typescript
// supabase/functions/stripe-webhook/index.ts
import Stripe from 'npm:stripe@14.0.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature')!;
  const body = await req.text();

  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    Deno.env.get('STRIPE_WEBHOOK_SECRET')!
  );

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    // Store payment in database
    await supabase.from('payment_records').insert({
      user_email: session.customer_email,
      stripe_payment_id: session.payment_intent,
      amount_paid: session.amount_total,
      documents_purchased: 50,
    });
  }

  return new Response(JSON.stringify({ received: true }));
});
```

---

## Pricing Psychology

### What to Charge:
**Time Savings Calculation:**
- Manual process: 30-40 minutes per closing package
- Your tool: 5 minutes
- Time saved: 35 minutes = $50-70 value (at $100/hr rate)

**Competitive Pricing:**
- Adobe Acrobat Pro: $20/month (but not specialized)
- Document management systems: $100-300/month (overkill)
- **Your sweet spot: $29-49/month** (specialized, affordable)

### Pricing Tiers:
```
Free Tier (Loss Leader):
- 3 documents lifetime
- Goal: Let them try it, get hooked

Basic ($19/month):
- 25 documents/month
- Perfect for occasional users
- 1-2 closings per week

Pro ($49/month):
- Unlimited documents
- Save templates
- Priority support
- Target: Full-time signing agents

Enterprise (Custom):
- Volume licensing
- API access
- White-label option
- Target: Signing services, title companies
```

---

## Next Steps

1. **Continue beta testing** with current free version
2. **Decide on pricing strategy** based on user feedback
3. **Set up Stripe account** when ready to monetize
4. **Implement usage tracking** in database
5. **Add payment flow** when you have 10+ interested users

---

## Questions to Answer Before Monetizing

1. How many documents does average user process per month?
2. What's their willingness to pay? (survey them)
3. One-time payment vs subscription preference?
4. What features would justify Pro tier?
5. Any enterprise customers interested?

---

*This document will evolve as you gather user data and feedback.*
