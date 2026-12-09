---
name: instagram-lead-finder
description: Autonomous lead finder, forensic qualifier, Supabase tracker, and Instagram DM outreach engine for web design and development targeting London accountancy practices and tax advisory firms.
---

# Autonomous Instagram Lead Finder & Outreach Skill: Accounting Edition

**Target Niche:** London Accountancy Practices, Chartered Accountants (ICAEW/ACCA) & Tax Advisers  
**Service Sold:** Modern Web Design, Frictionless Client Intake & Discovery Scheduling Portals  
**Database:** Supabase PostgreSQL (`instagram_leads`)  
**Outreach Method:** Instagram Direct Messages (Warmup Cadence: D1, D4, D7)  

---

## 1. Primary Mission

To scour Instagram and Google for London-based accounting and tax practices, qualify them for web design and client intake improvements (unprotected forms, outdated mobile menus, slow LCP, or no automated booking), log them into Supabase, and manage structured DM outreach according to account warm-up rules.

---

## 2. Qualification Criteria (Reply-Probability First)

> [!IMPORTANT]
> **The Reply-Probability Doctrine (`QUALIFIED PROSPECT ⇄ OUTBOUND → [AI] ATTENTION → LEADS`)**:
> A qualified prospect is NOT just a business with money and an outdated website ("trapped in the multiverse" with 0% reply probability). A **Qualified Prospect** has a **high verified probability of actually replying**. Score Proof-of-Life BEFORE sending any message, and feed reply outcomes back into the filter weekly.

### The 4 Proof-of-Life Signals (Score 0–4; Require >= 3 to Outreach)
1. **Alive Right Now (Recency Signal):** Posted on Instagram/LinkedIn, replied to a comment, responded to a Google Review, or launched a Meta Ad within the last **7–14 days**. *(Filters out 80% of dead accounts.)*
2. **Direct Decision-Maker Access (Zero Gatekeeper):** Founder, partner, or director runs their own Instagram DMs, LinkedIn, or WhatsApp Business directly — not a corporate receptionist wall.
3. **Active Growth Energy (Wealth Signal):** Actively trying to win clients right now (running ads, posting reels/product drops, hiring, publishing tax tips or bridal collections).
4. **Visible, Obvious Conversion Friction (Attention Hook):** Sending active attention into a slow mobile site, broken/missing intake flow, contradictory product/pricing media, or manual DM-only booking — giving AI a specific 1-line observation that earns a real reply without sounding spammy.

### Vertical Playbooks (UK `$ WEALTH` Niche)
- **Accountancy & Tax Practices (London / Berkshire / UK):** Partner-led (1–15 staff), active tax/MTD posts in last 14–45 days; hook on manual intake/onboarding, MTD deadline chasing, or slow mobile enquiry capture (benchmark build: *UK Accountancy OS*).
- **Luxury Fine Jewellers & Bridal Showrooms (London / Midlands / Yorkshire):** Active 22ct gold / bridal reels or TikTok drops; hook on WhatsApp-only leaks, baked-in social photo watermarks, or missing private showroom viewing capture (benchmark builds: *Niraj Jewellers*, *VEYRA 3D*, *Amaan Jewellers*).
- **UK Subscription, Clinic & Local Commercial Brands:** Active promos/offers with multi-device or appointment friction (benchmark build: *ChitramTV UK*).

### Two-Lane Acquisition Engine
- **Lane A (Mid-Tier £500–£5,000 Builds):** Reply-probability filtered AI outbound + tailored friction hooks feeding directly into portfolio inspection → `/book`.
- **Lane B (High-Value £5,000+ Custom OS & Retainers):** Never cold-pitch high-value owners with generic DMs. Publish genuine value teardowns, mobile UX audits, and real build breakdowns inside founder/industry communities so high-value owners notice authority organically and reach out inbound.

---

## 3. Message Sequence

### Day 1 (The Specific Compliment & Discovery Question)
```text
Hey {{name_or_there}}, came across your page and really liked the advice you're sharing, especially {{specific_hook}}.

Quick question, are most of your new client enquiries coming through Instagram/word-of-mouth, or do you have an automated onboarding/booking system in place?
```

### Day 4 (The Friction Follow-up)
```text
Hey {{name_or_there}}, had another look at your page. You've got some solid client advice on there. Just curious, do you handle all your client onboarding and discovery calls manually, or have you got an automated intake system in place?
```

### Day 7 (The Low-Pressure Exit)
```text
Hey {{name_or_there}}, last message from me 😅

I help accountancy practices modernise their websites with streamlined client intake, automated discovery scheduling, and secure document portals.

Thought it might be worth a chat, but no worries if you're not looking at that right now.
```

---

## 4. Operational CLI Commands

```bash
# Check status and warmup breakdown
node scripts/instagram-lead-finder/queue_manager.js status

# Get today's allocated targets (D4/D7 follow-ups prioritized first, then D1)
node scripts/instagram-lead-finder/queue_manager.js get-batch

# Launch Puppeteer autonomous sender
node scripts/instagram-lead-finder/ig_browser_sender.js send-batch

# Record sent status manually
node scripts/instagram-lead-finder/queue_manager.js record-sent <handle> <d1|d4|d7>

# Record positive client reply
node scripts/instagram-lead-finder/queue_manager.js record-reply <handle>
```
