# TutorHub

A mobile tutoring session booking application built with **React Native, Expo, TypeScript, and Supabase**.

TutorHub allows students to explore available tutoring sessions, view session details, book tutoring appointments, manage their bookings, and maintain their profiles.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Screenshots](#screenshots)
- [Project Structure](#project-structure)
- [Navigation](#navigation)
- [State Management](#state-management)
- [Database Design](#database-design)
- [Booking Rules](#booking-rules)
- [Session Reminders](#session-reminders)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [Android Build](#android-build)
- [Security](#security)

---

## Project Overview

TutorHub is a mobile application designed to make finding and booking tutoring sessions easier for students.

Students can browse tutoring sessions by subject and category, check session information, and reserve available seats.

The application uses Supabase for authentication and backend data management, while React Query and Zustand help manage application state.

## Features

### 1. Authentication
- Student registration and login.
- Supabase authentication.
- Forgot password functionality.
- Password reset through email.
- Show/hide password functionality.
- Logout functionality.

### 2. Tutoring Sessions
- Browse available tutoring sessions.
- View subject, tutor, category, schedule, and location.
- Filter sessions by category.
- View individual session details.
- Check available seats.

### 3. Booking Management
- Book tutoring sessions.
- Submit student ID and tutoring topic.
- View personal bookings.
- Prevent duplicate bookings.
- Prevent overlapping schedules.
- Prevent bookings when sessions are full.

### 4. Student Profile
- View student profile information.
- Manage profile information.
- Log out of the application.

### 5. Session Reminders
- Schedule local notifications 30 minutes before a tutoring session.
- Request notification permission before scheduling.
- Prevent duplicate reminders for the same booking.
- Replace previously scheduled reminders when a new one is created.
- Cancel reminders and remove their saved records.
- Refresh reminder status when the application returns to the foreground.
- Keep reminder information in local persistent storage.
- Reject reminders when a session starts within 30 minutes.

### 6. User Interface
- Reusable components.
- Form validation.
- Loading and error states.
- Password visibility controls.
- Splash screen.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK 58 | Development and build environment |
| TypeScript | Type safety |
| Supabase | Authentication and backend database |
| React Navigation | Application navigation |
| TanStack React Query | Server-state management |
| Zustand | Client-side state management |
| AsyncStorage | Persistent local storage |
| Jest | Automated testing |
| React Native Testing Library | Component and screen testing |
| EAS Build | Android application builds |

---

## Screenshots

Actual screenshots of the TutorHub Android application.

### Login
![TutorHub Login](docs/screenshots/login.png)

### Register
![TutorHub Register](docs/screenshots/register.png)

### Sessions
![TutorHub Sessions](docs/screenshots/sessions.png)

### Session Details
![Session Details](docs/screenshots/session-details.png)

### Book Session
![Book Session](docs/screenshots/book-session.png)

### My Bookings
![My Bookings](docs/screenshots/my-bookings.png)

### Profile
![My Profile](docs/screenshots/profile.png)

### Reset Password
![Reset Password](docs/screenshots/reset-password.png)

---

## Project Structure

```text
TutorHub/
│
├── assets/
│
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   ├── FilterChip.tsx
│   │   ├── FormField.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── SessionCard.tsx
│   │   └── StatusView.tsx
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── data/
│   │   └── sessions.ts
│   │
│   ├── hooks/
│   │   ├── useBookings.ts
│   │   ├── useProfile.ts
│   │   ├── useSessionAvailability.ts
        |-- useSessionReminders.ts
│   │   └── useSessions.ts
│   │
│   ├── lib/
│   │   └── queryClient.ts
│   │
│   ├── navigation/
│   │   ├── AppTabs.tsx
│   │   ├── navigationRef.ts
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   │
│   ├── screens/
│   │   ├── BookSessionScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MyBookingsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── ResetPasswordScreen.tsx
│   │   ├── SessionDetailsScreen.tsx
│   │   ├── SessionsScreen.tsx
│   │   └── SplashScreen.tsx
│   │
│   ├── services/
│   │   ├── authApi.ts
│   │   ├── authDeepLink.ts
│   │   ├── availabilityApi.ts
│   │   ├── bookingsApi.ts
│   │   ├── profileApi.ts
        |-- remindersApi.ts
│   │   ├── sessionsApi.ts
│   │   └── supabase.ts
│   │
│   ├── store/
│   │   ├── useFilterStore.ts
│   │   └── useProfileStore.ts
│   │
│   ├── types/
│   │   └── tutoring.ts
│   │
│   ├── utils/
│   │   ├── filterSessions.ts
│   │   └── hasConflict.ts
│   │
│   └── __tests__/
│       ├── component/
│       ├── screen/
│       └── unit/
│
├── supabase/
│   └── schema.sql
│
├── .env.example
├── .gitignore
├── App.tsx
├── app.json
├── eas.json
├── index.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

---

## Navigation

TutorHub uses React Navigation with a native stack navigator and bottom tab navigator.

### Root Stack

| Screen | Parameters |
|---|---|
| Splash | None |
| Login | None |
| Register | None |
| ResetPassword | None |
| MainTabs | Main tab navigation parameters |
| SessionDetails | `sessionId: number` |
| BookSession | `sessionId: number` |

### Bottom Tabs

| Tab | Purpose |
|---|---|
| Sessions | Browse tutoring sessions |
| MyBookings | View personal bookings |
| Profile | View student profile |

The `RootStackParamList` and `MainTabParamList` define navigation parameters using TypeScript.

---

## State Management

TutorHub uses different state management tools depending on the type of data.

| Tool | Responsibility |
|---|---|
| React Context | Authentication state |
| TanStack React Query | Server data, fetching, caching, and mutations |
| Zustand | Filter and profile-related client state |
| AsyncStorage | Persistent authentication and reminder storage |

React Query also invalidates session availability queries after successful booking mutations so that updated availability can be fetched.

AsyncStorage is also used by the reminder service to persist scheduled notification identifiers locally. The reminder hook refreshes reminder status when the app returns to the foreground.

---

## Database Design

TutorHub uses Supabase PostgreSQL.

The database schema is located at:

```text
supabase/schema.sql
```

### Database Tables

**1. profiles**

Stores student profile information.

- `user_id`
- `full_name`
- `student_id`
- `course`
- `email`
- `created_at`

**2. tutor_sessions**

Stores available tutoring sessions.

- `id`
- `subject`
- `tutor`
- `category`
- `description`
- `day`
- `start_time`
- `end_time`
- `room`
- `lat`
- `lng`
- `seats`
- `color`
- `created_at`

**3. bookings**

Stores student tutoring reservations.

- `id`
- `user_id`
- `session_id`
- `student_id`
- `topic`
- `checked_in`
- `created_at`

### Database Functions

**get_session_availability()**

Calculates the number of booked and available seats for each tutoring session.

**reserve_tutoring_session()**

Handles booking requests while checking authentication, duplicate bookings, available seats, and schedule conflicts.

### Row Level Security

Row Level Security (RLS) is enabled on the main database tables.

Policies restrict access to personal profiles and bookings so authenticated users can access only their own records.

Tutoring session information is publicly readable.

---

## Booking Rules

TutorHub implements several booking restrictions.

1. A student must be authenticated before booking.
2. A student cannot book the same tutoring session twice.
3. A session cannot accept bookings beyond its seat capacity.
4. A student cannot reserve two sessions with overlapping schedules.

### Schedule Conflict Prevention

The application includes a `hasConflict` utility for checking overlapping schedules.

The database also validates booking conflicts through `reserve_tutoring_session()`.

Two sessions conflict when they occur on the same day and their time intervals overlap.

This provides an additional database-side validation rather than relying only on the application interface.

---

## Session Reminders

TutorHub supports local notification reminders for booked tutoring sessions.

### Reminder Behavior

1. The student selects the reminder option for a booking.
2. The application requests notification permission.
3. A local notification is scheduled for 30 minutes before the next occurrence of the session.
4. The notification identifier is saved locally using AsyncStorage.
5. Existing reminders for the same booking are replaced to prevent duplicates.
6. The application checks scheduled notifications and refreshes reminder status when it returns to the foreground.

### Reminder Restrictions

- Notification permission must be granted.
- A reminder cannot be scheduled when the session starts within 30 minutes.
- Only one saved reminder is maintained per booking.
- A reminder can be cancelled from the My Bookings screen.

### Implementation Files

| File | Responsibility |
|---|---|
| `src/services/remindersApi.ts` | Schedule, replace, retrieve, and cancel reminders |
| `src/hooks/useSessionReminders.ts` | Manage reminder state and refresh behavior |
| `src/screens/MyBookingsScreen.tsx` | Display reminder controls |

Reminders are local device notifications. Their delivery depends on device notification permissions and operating-system behavior.

---

## Installation and Setup

### Requirements

- Node.js and npm
- Git
- Expo Go or an Android device
- Supabase account
- Android development environment if using an emulator

### 1. Clone the repository

```bash
git clone https://github.com/CinInc102/TutorHub.git
```

### 2. Enter the project directory

```bash
cd TutorHub
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Copy `.env.example` and rename the copy to `.env`.

Add your Supabase project credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Never commit your actual `.env` file.

### 5. Configure Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Open `supabase/schema.sql` from this repository.
4. Execute the SQL statements.
5. Confirm that the tables, policies, and database functions were created successfully.

### 6. Configure password recovery

Configure the Supabase authentication redirect URL to support the application's deep-link scheme:

```text
tutorhub://reset-password
```

The application uses the `tutorhub` URL scheme configured in `app.json`.

---

## Running the Application

Start the Expo development server:

```bash
npm start
```

For Android:

```bash
npm run android
```

For tunnel-based testing:

```bash
npx expo start --tunnel --clear
```

Scan the QR code using Expo Go.

---

## Testing

TutorHub uses Jest and React Native Testing Library.

Run all tests:

```bash
npm test -- --runInBand
```

Run tests in watch mode:

```bash
npm run test:watch
```

Check TypeScript:

```bash
npx tsc --noEmit
```

Check Expo dependency compatibility:

```bash
npx expo install --check
```

### Current Test Results

| Test Category | Test Files |
|---|---:|
| Components | 3 |
| Screens | 4 |
| Unit Tests | 5 |
| Utilities | 1 |
| **Total** | **13** |

### Latest Verified Results

- 13 test suites passed.
- 76 tests passed.
- 0 failed tests.
- TypeScript compilation check passed using `npx tsc --noEmit`.
**Latest verified result:**
- 11 test suites passed.
- 44 tests passed.
- TypeScript compilation check passed.

---

## Android Build

TutorHub uses Expo Application Services (EAS).

The EAS configuration is located in:

```text
eas.json
```

### Preview APK

Build an Android preview APK:

```bash
eas build --platform android --profile preview
```

The preview profile uses internal distribution and APK output.

### Production Build

```bash
eas build --platform android --profile production
```

Build links should be added here after publishing:

**Android Build:** The APK download link will be added after the EAS build is published.

## Android APK Download

The latest TutorHub Android APK was successfully built using Expo Application Services (EAS).

- **Platform:** Android
- **Build Profile:** Preview
- **Distribution:** Internal
- **Version:** 1.0.0
- **Expo SDK:** 58
- **Build Status:** Finished

**[Download TutorHub APK](https://expo.dev/artifacts/eas/0ecBNFZJKHlZJbBglSZNO9hzzPo03NLwWOrUCIdq4sw.apk)**

**[View EAS Build Details](https://expo.dev/accounts/nic_inc/projects/TutorHub/builds/ebf9ef0e-bffd-430e-b3fc-117dfd4a4276)**


---

## Security

The project follows these security practices:

- Environment variables are stored in `.env`.
- `.env` is excluded from Git.
- `.env.example` contains placeholders only.
- Supabase Row Level Security protects user-specific records.
- Database functions validate booking operations.
- Direct booking inserts are restricted.
- Authentication is required for protected operations.

Never commit Supabase service-role keys, passwords, or other private credentials.

---

## Developer

**Project:** TutorHub  
**Course:** BSIT  
**Platform:** Android / React Native  
**Backend:** Supabase  
**Language:** TypeScript

---

## License

See the `LICENSE` file for licensing information.