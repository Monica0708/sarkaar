# 🏛️ SARKAAR SAHAYAK — Master Build Prompt

> Copy everything below this line and paste it into Claude / Claude Code to build the full prototype.

---

## PROMPT START

I want you to build **"Sarkaar Sahayak"** (Government Helper) — an AI-powered voice/text-first multilingual assistant that helps rural and semi-urban Indian citizens discover, understand, and apply for government schemes they're eligible for (PM-KISAN, Ayushman Bharat, PM Awas Yojana, scholarships, fertilizer subsidies, skill development programs, etc.).

This is for a hackathon submission under the **"Open Innovation"** track with a **"Cognitive Load Solver"** angle — the core innovation is reducing the bureaucratic and informational complexity citizens face, not just listing schemes.

### Tech Stack (strict three-tier separation)
- **Frontend:** React (Vite), Tailwind CSS, clean component structure in `/frontend`
- **Backend:** Node.js + Express, REST API, in `/backend`
- **Database:** PostgreSQL with a clear schema, in `/database` (include a `schema.sql` and seed data script)
- **AI Layer:** Claude API (Anthropic) for natural language understanding, eligibility reasoning, and plain-language explanation generation. Use a separate `/backend/services/aiService.js` module so the AI logic is cleanly isolated and swappable.

### Core User Flow
1. User opens app (WhatsApp-style chat UI), picks a language (Tamil / Hindi / Kannada / English).
2. User describes themselves in natural language OR answers a short guided Q&A: occupation, income, land ownership, family size, state, special category (woman/SC-ST/disabled/senior citizen/student).
3. AI matches user against a scheme database (seed with ~25-30 real schemes with real eligibility rules — PM-KISAN, Ayushman Bharat (PMJAY), PM Awas Yojana, National Scholarship Portal schemes, PM Ujjwala Yojana, e-Shram, Atal Pension Yojana, Soil Health Card, PM Fasal Bima Yojana, etc.)
4. AI returns a **ranked, explained list** of schemes the user qualifies for — explained in plain, non-bureaucratic language in their chosen language style.
5. For each matched scheme, generate: required documents checklist, step-by-step application process, and nearest CSC (Common Service Centre) guidance (mock geolocation is fine).
6. Dashboard view: "Schemes you can claim today" with progress tracker per scheme (Not Started / Documents Ready / Applied / Approved).

### MUST-HAVE Extra Features (add these — they're what will make this stand out)

1. **Cognitive Load Score** — For every scheme, show a visual "complexity meter" (Easy/Medium/Hard) based on number of documents + steps required, so users (and judges) immediately see the app is *measuring and reducing* complexity, not just displaying it.

2. **"Explain Like I'm New to This" toggle** — A simplicity slider/toggle that re-generates the AI's explanation in either (a) one-line summary, (b) plain conversational paragraph, or (c) full official detail — same scheme, three cognitive load levels.

3. **Document Auto-Detector (mock OCR)** — User uploads/photographs a document (Aadhaar, land record, income certificate); show a mock "AI extracted: Name, DOB, Land Area" card. (Use a stubbed/mock response — don't wire real OCR unless they ask.)

4. **Voice-first interaction** — Use the Web Speech API for browser-based speech-to-text and text-to-speech so the user can literally speak their situation and hear the answer read back, in the selected language.

5. **Family Profile Mode** — One profile can hold multiple family members (since schemes often apply per-individual, e.g., scholarships for children, pension for elders) — show a combined household dashboard.

6. **Application Status Tracker with Reminders** — Simple Kanban-style tracker (Eligible → Documents Pending → Submitted → Approved) with mock reminder notifications ("Your PM-KISAN application needs Aadhaar-bank linking — pending 3 days").

7. **Trust & Safety Panel** — Persistent footer/banner: "Sources: Official government data only. Final eligibility is decided by the respective department. Sarkaar Sahayak does not store Aadhaar or sensitive data beyond your session." Include a visible **Privacy Mode toggle** that wipes uploaded documents/session data instantly.

8. **Nearest CSC Locator** — Mock map view (can use static coordinates/dummy data) showing 2-3 nearby Common Service Centres with distance and what to bring.

9. **Offline-Friendly / Low-Bandwidth Mode** — A toggle that switches the UI to a text-only, low-data version, signaling design awareness for rural connectivity — important for judges evaluating real-world feasibility.

10. **Impact Dashboard (Admin/Judge view)** — A separate `/admin` or `/impact` route showing aggregate mock stats: "1,240 citizens matched to schemes this month," "₹2.3 Cr in potential benefits surfaced," "Top 5 most-matched schemes" — this single screen massively boosts demo storytelling for judges.

11. **Multi-language UI switching** — Not just AI responses but full UI chrome (buttons, labels, nav) switching between Tamil/Hindi/Kannada/English using a simple i18n JSON structure (`/frontend/locales/ta.json`, `hi.json`, `kn.json`, `en.json`).

12. **"Why was I matched / not matched" transparency card** — For every scheme, a collapsible explanation showing exactly which eligibility criteria the user met or missed — builds trust and demonstrates explainable AI, which judges love.

### Persona to design around
**Ramesh, 42**, marginal farmer in rural Karnataka, owns 3 acres, ₹1.5 lakh/year income, limited smartphone literacy, speaks Kannada, frustrated after failed government office visits. Design every UI screen to be usable by Ramesh — large tap targets, minimal text, icons + voice over dense forms.

### Database Schema Requirements
Design `schema.sql` with at minimum these tables:
- `users` (id, name, phone, preferred_language, state, district)
- `family_members` (id, user_id, name, relation, age, gender, occupation)
- `schemes` (id, name, category, description, eligibility_rules JSON, documents_required JSON, application_steps JSON, complexity_score, official_link)
- `user_scheme_matches` (id, user_id, scheme_id, match_score, status, matched_reasons JSON, missing_reasons JSON)
- `csc_centres` (id, name, address, lat, lng, district)

### AI Service Requirements
In `aiService.js`, structure the Claude API calls to:
- Take structured user profile JSON → return structured JSON of matched schemes with reasoning (use JSON-only system prompt as described in your `<structured_outputs_in_xml>` capability)
- Take a scheme + complexity level → return plain-language explanation text
- Take a free-text user description (e.g., "naan oru chinna farmer, 2 acre land") → extract structured profile fields (occupation, income, land, state) before matching

### Design Direction — "Warm Civic" Design System (Starbucks-inspired token structure)

Use this EXACT design system structure (adapted from a Starbucks-style design token system into a civic/government-trust context). NOT generic corporate SaaS blue, NOT sterile government-portal gray.

**Visual Theme:** A warm, confident "civic flagship" feel — like a trustworthy local help-desk, not a bureaucratic form. Warm cream canvas with a calibrated multi-tier green system (echoes Indian civic/agricultural trust associations without being literal-flag), gold reserved ONLY for celebration/approval moments (never general UI).

**Color Tokens:**
- `--canvas-warm: #f2f0eb` (primary page background — warm cream, NOT white)
- `--canvas-ceramic: #edebe9` (section separators, secondary zones)
- `--green-primary: #006241` (headings, brand anchor — "Sahayak Green")
- `--green-accent: #00754A` (ALL primary CTAs, the floating voice-assistant button)
- `--green-deep: #1E3932` (dark feature bands, footer, Impact Dashboard header)
- `--green-uplift: #2b5148` (decorative accents, secondary dark surfaces)
- `--green-tint: #d4e9e2` (success states, "Eligible" badge backgrounds, matched-scheme card tint)
- `--gold: #cba258` (RESERVED — only for "Application Approved" celebration moments and Cognitive-Load "Easy" badge — never a general accent)
- `--gold-tint: #faf6ee` (background wash under celebration/approval cards only)
- `--text-primary: rgba(0,0,0,0.87)` (never pure black — matches warm canvas temperature)
- `--text-secondary: rgba(0,0,0,0.58)` (metadata, helper text, document checklist sub-labels)
- `--text-on-dark: rgba(255,255,255,1)` / `--text-on-dark-soft: rgba(255,255,255,0.70)`
- `--red-error: #c82014` (missing-document warnings, ineligibility flags — used sparingly, never alarming)
- `--white: #ffffff` (card surfaces)

**Typography:**
- Primary font: Inter or Manrope (substitute for proprietary SoDoSans) — apply tight `-0.01em` letter-spacing everywhere, this is what gives the "confident, not shouting" feel
- Headings: weight 600 in `--green-primary`; body copy: weight 400 in `--text-primary` — hierarchy comes from WEIGHT + COLOR, not size jumps (H1 and H2 can share size, differ in weight/color)
- Body text: 16px/1.5, never smaller than 14px anywhere (low-literacy readability requirement)
- For voice-transcript bubbles and chat UI: slightly larger 18-19px for easy scanning

**Component Rules (apply universally):**
- ALL buttons: `50px` border-radius (full pill) — no exceptions, including "Apply Now," "Check Eligibility," language toggle
- ALL buttons: `transform: scale(0.95)` on active/press state, `0.2s ease` transition — this is the signature micro-interaction, apply it everywhere
- Primary CTA pill: `--green-accent` fill, white text, weight 600
- Secondary/outlined pill: transparent bg, `--green-accent` text + border
- Cards: `12px` border-radius, layered whisper-soft shadow `0 0 0.5px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.24)` — never one heavy shadow, always 2 stacked low-alpha ones
- **Floating Voice Assistant Button (the "Sahayak Button" — equivalent to Starbucks' Frap button):** `56px` circular, `--green-accent` fill, white mic/voice icon, fixed bottom-right, layered shadow `0 0 6px rgba(0,0,0,0.24)` + `0 8px 12px rgba(0,0,0,0.14)`, `scale(0.95)` press state. This is THE signature element of the app — persistent on every screen, one-tap voice access from anywhere.
- Page rhythm (color-block sections, like the Starbucks cream→white→dark-green→cream pattern): Cream hero → White scheme-matching cards → Dark-green (`--green-deep`) Impact Dashboard / feature band with white text → Cream utility zone (document checklist, CSC locator) → Dark-green footer with Trust & Safety panel in white/gold text

**Specific Screen Treatments:**
- **Cognitive Load Score badge:** small pill, `50px` radius — Easy = `--green-tint` bg with `--green-primary` text; Medium = `--gold-tint` bg with a muted amber text; Hard = light red tint with `--red-error` text. Always paired with a 1-3 dot/bar visual meter, not just text.
- **Matched Scheme Card:** White card, `12px` radius, whisper shadow, `--green-tint` left border-accent strip (4px) to signal "you qualify," scheme name in `--green-primary` weight 600, plain-language one-liner below in `--text-primary`, Cognitive Load badge top-right corner.
- **"Why matched / not matched" expandable:** Accordion using `300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)` ease-out, matched criteria with green checkmarks, missing criteria with neutral gray (not red/alarming) dashes.
- **Impact Dashboard (judge-facing screen):** Full dark-green (`--green-deep`) band, large white stat numbers (weight 600, 48px+), gold accent ONLY on the single hero stat (e.g., "₹2.3 Cr surfaced") to make it feel like a celebrated achievement — this is the one place outside approval-moments gold appears, and it's deliberate: it's the "win" stat.
- **Application Approved state:** This is the OTHER place gold appears — `--gold-tint` background card, `--gold` border accent, small celebratory icon, signals ceremony for an actual civic win for the user.
- **Document checklist / CSC locator:** Cream canvas (`--canvas-warm`), white cards floating on top, large tap targets (min 48px height — civic users need generous touch targets, even more than retail).

**Mobile-first requirements:**
- Outer gutter: `16px` mobile → `24px` tablet → `40px` desktop
- Global nav/header height: progressive `64px` → `72px` → `83px` → `99px` across breakpoints
- The Sahayak floating voice button persists at all breakpoints, never collapses into a menu
- Touch targets minimum 44px, prefer 48px+ given low-smartphone-literacy persona

**Do:**
- Use the warm cream canvas everywhere instead of white/gray — this single choice is what makes it feel "helpful neighbor" instead of "government portal"
- Keep the green tiers role-mapped (don't flatten to one green)
- Apply `scale(0.95)` press feedback universally — small detail, judges notice polish
- Treat gold as sacred — only Impact Dashboard hero stat + Approval ceremony

**Don't:**
- Don't use pure white page background or pure black text
- Don't use gold as a decorative accent anywhere else — it dilutes the "this is a big deal" signal
- Don't square button corners — pill shape is non-negotiable for the brand feel
- Don't use red aggressively — missing documents/ineligibility should read as "not yet," not "error"

### Deliverables
1. Full working React + Node + PostgreSQL prototype with the flows above
2. Seed data script with 25-30 real Indian government schemes and realistic eligibility rules
3. A short `README.md` explaining: the problem, the cognitive-load-solver angle, architecture, and how to run it locally
4. Make sure the Impact Dashboard and Cognitive Load Score features are visually polished first — these are the two screens most likely to be shown in the live demo/judging round.
5. Implement the "Warm Civic" design system above as actual CSS custom properties (`:root` variables) in a shared `theme.css` / Tailwind config — not just referenced loosely. Every component should pull from these tokens so the whole app feels like one consistent product, not a patchwork of AI-generated screens.

Build this step by step: start with the database schema and seed data, then backend API + AI service, then frontend chat flow, then the extra features in the priority order listed above (Cognitive Load Score and Impact Dashboard first, Offline Mode last if time-constrained).

## PROMPT END