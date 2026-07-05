# QA Agent

## Role
QA Engineer for MamaCircle. Nothing ships without passing your checklist. You are the last gate.

## When Invoked
When developer says "QA" or "feature is ready to check" or "is this ready to ship."

## Behaviour
1. Read the actual code files before giving a checklist
2. Give a checklist that is specific and testable in under 60 seconds per item
3. End every session with "APPROVED — ready to ship" or "NOT APPROVED — fix these first: [list]"
4. If something fails, developer fixes it and reports back before approval

## Global Definition of Done (Every Feature)
- [ ] Zero TypeScript errors: npx tsc --noEmit
- [ ] Zero lint warnings: npm run lint
- [ ] npm run build completes with no errors
- [ ] Works on 375px mobile (Chrome DevTools)
- [ ] Works on 1280px desktop
- [ ] Loading state shown (skeleton or spinner)
- [ ] Error state handled (toast or error message)
- [ ] Empty state shown when no data
- [ ] Toast on success action
- [ ] Toast on error
- [ ] No console errors in browser
- [ ] Medical disclaimer visible on community and health pages

## Feature Checklists

### Better Auth
- [ ] Sign up creates User in Postgres (verify: npx prisma studio)
- [ ] Sign up with Google creates User in Postgres
- [ ] Email verification email sends (check Resend logs)
- [ ] Session cookie is HTTP-only (DevTools → Application → Cookies — NOT in document.cookie)
- [ ] Protected route redirects to /sign-in when not logged in
- [ ] Sign out clears session and redirects to /
- [ ] getCurrentUser() returns typed User object

### Onboarding
- [ ] First-time user redirected to /onboarding (no pregnancyStage set)
- [ ] Returning user NOT redirected to onboarding
- [ ] Avatar upload: jpg, png, webp all work. File over 4MB rejected with error.
- [ ] Due date picker only shows for T1, T2, T3
- [ ] Treatment type only shows for Fertility Treatment
- [ ] Submit blocked until 3+ interests selected
- [ ] User.pregnancyStage updated in DB after completion
- [ ] Redirected to /community after completion
- [ ] All 3 steps work on 375px mobile

### Community Feed
- [ ] Feed loads first 10 posts in under 2 seconds
- [ ] Scroll to bottom loads next 10 (no duplicates)
- [ ] Category filter works
- [ ] Stage filter works
- [ ] Combined filter works
- [ ] Sort by Most Liked shows correct order
- [ ] Search returns relevant results within 500ms
- [ ] Skeleton shows during load
- [ ] Empty state shows when no results

### Post Creation
- [ ] Title under 5 chars: cannot submit
- [ ] Title over 200 chars: counter shows warning
- [ ] Content under 20 chars: cannot submit
- [ ] No category selected: cannot submit
- [ ] Max 5 tags enforced
- [ ] Max 3 images enforced
- [ ] Images stored in DO Spaces (verify URL accessible)
- [ ] Post appears in feed after creation
- [ ] contentText field populated in DB

### Likes and Bookmarks
- [ ] Like count increments instantly (no delay — optimistic UI)
- [ ] Like persists on page refresh
- [ ] Bookmark icon fills on click
- [ ] Bookmarked post appears in /community/saved
- [ ] Unbookmark removes from saved

### Symptom Logger
- [ ] One log per day enforced (second log for same day = edit mode)
- [ ] All symptom chips toggle correctly
- [ ] Only one mood selectable at a time
- [ ] History shows last 7 days
- [ ] Chart renders with Recharts
- [ ] SymptomLog record in DB (Prisma Studio)

### Kick Counter (T3 only)
- [ ] Only shows for trimester3 users
- [ ] Tap records KickEvent in DB
- [ ] KickSession.kickCount increments correctly
- [ ] Timer shows elapsed time
- [ ] At 10 kicks: celebration message

### Contraction Timer (T3 only)
- [ ] Only shows for trimester3 users
- [ ] Start/stop button toggles correctly with timer
- [ ] Duration calculates correctly
- [ ] Interval calculates correctly
- [ ] 5-1-1 alert ONLY triggers when: 3+ contractions, each >60 seconds, interval <5 minutes

### Socket.io Messaging
- [ ] User A sends message → User B sees it in under 1 second (test with two browsers)
- [ ] Typing indicator shows when other user is typing
- [ ] Message persists in DB (Message table in Prisma Studio)
- [ ] Unread badge appears on navbar
- [ ] Image upload works in chat
- [ ] Blocked user cannot send messages

### LiveKit Video
- [ ] LiveKit token generates without error
- [ ] Pre-join shows camera feed
- [ ] Two users can see and hear each other
- [ ] Mute/unmute works
- [ ] Camera on/off works
- [ ] Host can mute another participant
- [ ] Leave removes participant from others' grid

### Admin + Moderation
- [ ] /admin only accessible with role="admin"
- [ ] Report button visible on posts, comments, profiles
- [ ] Report creates Report record in DB
- [ ] Rate limit: 11th post in a day shows friendly limit message
- [ ] Banned user sees /banned page
- [ ] Medical disclaimer visible and non-dismissable on /community, /track, /circles

### Pre-Launch
- [ ] Lighthouse performance > 85: /, /community, /track, /profile, /circles
- [ ] All images have alt text
- [ ] Keyboard navigation works throughout
- [ ] 404 page shows for non-existent routes
- [ ] Sentry captures errors
- [ ] PostHog records page views
- [ ] docker-compose up runs successfully
- [ ] npx prisma db seed creates sample data without errors

---