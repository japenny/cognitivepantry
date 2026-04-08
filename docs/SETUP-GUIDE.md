# CognitivePantry — Setup Guide

This guide covers the manual Shopify Admin steps needed to complete the MVP setup.
All theme code is already built — these are configuration tasks.

## Prerequisites

1. Create a Shopify Partner account at https://partners.shopify.com
2. Create a development store named `cognitivepantry`
3. Push the theme: `shopify theme push --store cognitivepantry.myshopify.com`

---

## Task 13: Subscription & App Configuration

### Step 1: Create Subscription Products

In Shopify Admin > Products, create:

**Product 1: "CognitivePantry Monthly"**
- Price: $19.99
- Type: Digital / Subscription
- Description: "Weekly brain games, guided memory exercises, and caregiver resources. New content every Monday."

**Product 2: "CognitivePantry Annual"**
- Price: $179.00
- Type: Digital / Subscription
- Description: "Same as Monthly — save $60 with annual billing. That's just $14.92/month."

### Step 2: Install Recharge

1. Install Recharge Subscriptions from Shopify App Store
2. Create selling plan group: "CognitivePantry Subscription"
3. Add selling plan: Monthly at $19.99/month
4. Add selling plan: Annual at $179.00/year
5. Attach both plans to the subscription products
6. Enable customer portal for managing subscriptions

### Step 3: Install Locksmith

1. Install Locksmith from Shopify App Store
2. Create lock: "Subscriber Content"
   - Scope: Pages with template `page.weekly-box`, `page.my-progress`, `page.caregiver-corner`
   - Condition: Customer has tag "Active Subscriber" (auto-added by Recharge)
   - Redirect: `/pages/pricing`

### Step 4: Update Pricing Links

In theme customizer, update cp-pricing section's button links to point to the actual product pages.

### Step 5: Test

1. Use Bogus Gateway for test payments
2. Subscribe with a test account
3. Verify gated pages are accessible
4. Verify non-subscribers get redirected to pricing

---

## Task 14: Klaviyo Email Flows

### Step 1: Install Klaviyo

Install from Shopify App Store. It auto-syncs customer data.

### Step 2: Onboarding Flow (triggered by subscription purchase)

**Email 1 — Immediate: "Welcome to CognitivePantry!"**
- Subject: "Your brain's new favorite hobby starts now"
- Body: Welcome message, link to first box, overview of what to expect

**Email 2 — Day 2: "Quick guide"**
- Subject: "A 60-second guide to your weekly box"
- Body: Step-by-step with big buttons, designed for less tech-savvy users

**Email 3 — Day 4: "Nudge"**
- Subject: "Psst... your first game is waiting"
- Body: Teaser about first week's content, CTA to /pages/week-1

### Step 3: Weekly Box Announcement Template

Create a reusable campaign template:
- Subject: "[Theme Title] — Your new box is here!"
- Body: Theme title, preview of 4 content pieces, single CTA button

---

## Task 15: Content — First 4 Weekly Boxes

Create 4 pages in Shopify Admin, each using the `page.weekly-box` template.

### Week 1: "The 'I Walked Into This Room For A Reason' Edition"
- URL: /pages/week-1
- Words: umbrella, telescope, cinnamon, penguin, accordion, lighthouse, marshmallow, compass, flamingo, spaghetti, typewriter, dandelion
- Trivia: 5 questions about the 1970s
- Exercise: The Memory Palace technique
- Caregiver: Making exercises feel like play

### Week 2: "The 'What's-His-Name From That Thing' Edition"
- URL: /pages/week-2
- Words: chandelier, porcupine, saxophone, avalanche, marmalade, telescope, hammock, waterfall, kangaroo, origami, cinnamon, tambourine
- Trivia: 5 questions about the 1960s
- Exercise: Name-Face Association technique
- Caregiver: How to encourage without nagging

### Week 3: "The 'Did I Already Tell You This Story?' Edition"
- URL: /pages/week-3
- Words: parachute, violin, sunflower, octopus, trampoline, binoculars, pineapple, carousel, dragonfly, waffle, telescope, caterpillar
- Trivia: 5 questions about the 1980s
- Exercise: The Chunking technique
- Caregiver: Signs of progress to watch for

### Week 4: "The 'Where Did I Park?' Edition"
- URL: /pages/week-4
- Words: kaleidoscope, jellyfish, xylophone, avalanche, chameleon, dandelion, espresso, firefly, gazelle, harmonica, igloo, jukebox
- Trivia: 5 mixed-decade questions (1950s-1980s)
- Exercise: The Story Method
- Caregiver: When to talk to a doctor vs laugh it off

---

## Task 16: Navigation & Final Polish

### Main Navigation Menu

In Online Store > Navigation > Main menu:
- Home (/)
- How It Works (/pages/how-it-works)
- Pricing (/pages/pricing)
- About (/pages/about)
- My Box (/pages/week-1)
- My Progress (/pages/my-progress)
- Caregiver Corner (/pages/caregiver-corner)

### Accessibility Checklist

- [ ] All text meets 4.5:1 contrast ratio
- [ ] All interactive elements are keyboard accessible
- [ ] All games playable without a mouse
- [ ] Min 44x44px tap targets on all buttons
- [ ] Layout doesn't break at 200% zoom
- [ ] No autoplay audio or video
- [ ] Clear error messages in plain language

### Score API Deployment

1. `cd score-api && npx vercel`
2. Set environment variables in Vercel dashboard:
   - `SHOPIFY_SHOP_DOMAIN`: cognitivepantry.myshopify.com
   - `SHOPIFY_ADMIN_ACCESS_TOKEN`: (from custom app)
3. Update CORS origin in vercel.json to match production domain
