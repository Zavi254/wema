# Design Screens Tracker

## Status Key
✅ Complete — reviewed and approved by UX + Tech Lead agents
🔄 Generated — exists in Stitch, pending agent review
⏳ Not Started — not yet generated in Stitch

## Review Process
1. Developer exports Tailwind CSS or screenshot from Stitch
2. Say "UX — review [screen name]" in Claude Code
3. UX Designer checks against design decisions in UX-DESIGNER.md
4. If approved: say "Tech Lead — break [screen name] into components"
5. Tech Lead gives component breakdown and file locations
6. Both approved → mark ✅

---

## Foundation
- 🔄 Landing Page — hero, features, how it works, journey stage strip, footer
- 🔄 App Shell Desktop — 280px sidebar, 56px topbar, 320px right panel
- 🔄 Mobile Navigation — 56px top bar, floating coral Create button, slide-out drawer

## Auth & Onboarding
- 🔄 Sign Up — centered 420px card, Google OAuth + email
- 🔄 Sign In — same card, italic subheading, forgot password right-aligned
- 🔄 Onboarding Step 1 — 3-segment progress bar, avatar upload with dashed coral border
- 🔄 Onboarding Step 2 — 7 journey stage cards 3-column grid, coral selected state
- 🔄 Onboarding Step 3 — 20 interest chips, coral selected, minimum 3 enforced

## Community
- 🔄 Community Feed — 4 post cards, category badges, engagement bar
- 🔄 Post Detail — rich text, medical disclaimer between post and comments, nested replies with #FCA5A5 border
- 🔄 Create Post — borderless title input, 4 category pills, BlockNote editor with toolbar
- 🔄 User Profile — avatar overlaps cover, JourneyStageWidget, coral underline tabs
- 🔄 Members Directory — horizontal scroll suggested row with fade, 3-column grid

## Social & Real-Time
- 🔄 Messages — two-panel, coral sent bubbles, active conversation #FDE8EF + 3px coral border
- 🔄 Circles Listing — 2-column grid, live card with green glow, spots progress bar
- ⏳ Circle Detail — not yet generated (needed before video room flow is complete)
- 🔄 Video Pre-Join — dark #1A1A2E bg, white card, 16:9 camera preview, circle toggles
- 🔄 Video Room In-Call — full dark theme, 3x2 grid, coral speaker glow, floating pill bar

## Health Tracking
- 🔄 Health Dashboard — 4 cards, 2x2 quick actions, week content card with coral left border
- 🔄 Symptom Logger — coral dots date selector, chip symptoms, emoji mood, Recharts bar chart
- ⏳ Weight Tracker — not yet generated
- 🔄 Kick Counter — 160px ring, 120px tap button coral glow, green success, session history
- 🔄 Contraction Timer — 88px start/stop (red/green), 5-1-1 alert, Geist Mono 40px timer
- ⏳ Fertility Cycle Tracker — not yet generated
- ⏳ Fertility Milestones — not yet generated

## Supporting
- 🔄 Settings — stacked cards, coral toggles, #FFF5F5 danger zone
- 🔄 Admin Dashboard — metric cards, line + donut charts, stage distribution bars
- 🔄 Moderation Queue — 5 status badges, #F5F5F0 inset content preview
- ⏳ Community Guidelines — not yet generated

## Components
- 🔄 Journey Stage Widget (5 variants) — TTC purple, Fertility pink, Pregnant white+ring, Postpartum gold, Supporter blue
- 🔄 Medical Disclaimer Banner — #FFFBEB, 3px amber left border, right corners only rounded
- ⏳ Post Card (standalone)
- ⏳ Member Card (standalone)
- ⏳ Circle Card (standalone)
- ⏳ Toast Notifications (4 variants — success/error/warning/info)
- ⏳ Empty States (5 variants — feed/search/messages/circles/bookmarks)

---

## Progress
Generated (pending review): 22 screens + 2 components = 24
Not yet generated: 4 screens + 5 components = 9
Approved and complete: 0

Total: 0/33 approved