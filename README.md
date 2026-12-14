Screenshots
![login](image-2.png)
![login2](image-3.png)
![home](image-4.png)
![details](image-5.png)
![details2](image-6.png)
![fav](image-7.png)
![smartsearch](image-8.png)

 Setup and Installation

* Prerequisites

- Node.js (LTS version)
- npm
- Expo Go on an Android or iOS device
- Internet connection

 Installation

Clone the repository:


git clone YOUR_GITHUB_REPOSITORY_URL
cd passport


Install the dependencies:

npm install


Start the Expo development server:


npx expo start


Scan the QR code using Expo Go to run the application on a mobile device. To launch an Android emulator, press `a` in the Expo terminal.

* Quality Checks

The following commands are available to verify the project:


npm run typecheck
npm run lint
npm test


*Architecture Overview

The application follows a feature-based structure that separates API communication, state management, navigation, reusable components and application screens.


src/
├── api/              Country API integration and RTK Query endpoints
├── components/       Reusable UI components
├── features/
│   ├── auth/         Authentication state management
│   └── favourites/  Favourites state management
├── navigation/      Authentication, stack and tab navigation
├── screens/          Login, Register, Home, Details, Favourites and Profile
├── store/            Redux store configuration and typed hooks
├── theme/            Shared colours, spacing and typography
└── utils/            Persistence, validation and search utilities

App.tsx                Application entry point


The application uses a modular structure to improve code organization, maintainability and reusability. Each feature is separated into appropriate modules, allowing the application to be developed and maintained independently.

* State Management

Passport uses Redux Toolkit for centralized application state management and RTK Query for handling asynchronous country API requests.

- Redux Toolkit: Manages authentication and favourites state across the application.
- RTK Query: Handles country data fetching, loading states, API errors and response caching.
- AsyncStorage: Persists favourite country codes locally so they remain available after restarting the application.
- Expo SecureStore:Securely stores authentication tokens using platform-backed secure storage.

This approach separates application state, API data and persistent storage, making the application easier to maintain and test.

* Key Decisions

 1. Redux Toolkit and RTK Query

Redux Toolkit was selected to manage shared application state, while RTK Query handles API communication and caching. This avoids implementing separate API loading and error-handling logic in individual screens.

 2. Secure Authentication Storage

Expo SecureStore was selected for authentication token storage instead of ordinary AsyncStorage because authentication credentials require secure platform-backed storage.

3. Persistent Favourites

AsyncStorage was selected to persist favourite country codes locally. This allows users to retain their saved countries even after closing and reopening the application.

 4. Debounced Smart Search

A 350 ms debounce was implemented to reduce unnecessary filtering operations while users type. Region filter chips provide an additional way to narrow down country results.

 5. Country Code-Based Navigation

The Details screen receives a country code instead of an entire country object. It independently retrieves the required country information, keeping navigation parameters lightweight and reducing dependency on potentially outdated list data.