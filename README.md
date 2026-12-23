# BBC – Beyond Business Community (React Native · Expo)

Frontend build of the BBC web model (`bbc-app-main`). **Phase 1 = frontend only.** All data is kept on the device so every flow can be reviewed; the backend comes after approval.

## Run
```bash
npm install
npx expo start          # press "a" for Android, or scan the QR in Expo Go
```
Build an installable APK for the client: `npx eas build -p android --profile preview`

## What is inside
| Area | Screens |
|---|---|
| Entry | Boot, Welcome, Login, Forgot password (3 steps), Registration (4 steps), Secure payment (UPI QR / UPI ID / Card / Net banking / Cash), Payment success |
| Status | Pending approval, Rejected, Blocked, Expired + Renew |
| Member | Home, Community chat, Group info, Directory (search, category, A–Z, paging), Business profile, Edit profile, Catalogue, Events, Event details, Photo albums + zoom viewer, Learning, Announcements, Notifications, Settings & activity mode, My membership |
| Admin | Dashboard, Approvals (bulk), Members, Member profile + access control, Create member, Memberships & payments, Updates (announcements/resources), Event form, Reports, Settings & roles |

## Responsive design
`src/lib/responsive.ts` is the single source: fonts/spacing scale with screen width, content is capped at 620 dp and centred on tablets, grids compute columns from width, safe-area insets are respected (edge-to-edge Android), keyboard avoidance on forms and chat, system font size capped so layouts never break.

## Backend-ready structure
`src/store/app.ts` is the only data layer. Each action (login, createMember, decide, sendMsg …) maps to one API call later; screens do not change.

## Review-stage switches (`src/config.ts`)
`SHOW_DEMO_LOGINS` (one-tap member/admin) and `DEMO_TOOLS` (expiry preview). Set both to `false` for production.
Demo logins: `member@bbc.demo / demo123`, `admin@bbc.demo / admin123`. Demo OTP: `123456`.
"# bbc-skin-app-native" 
