* AI usage disclosure — Passport

I used ChatGPT as an AI coding assistant while developing this assignment. It helped interpret the assignment requirements, plan the feature-based project structure, draft React Native/TypeScript screens and components, create Redux Toolkit slices and RTK Query endpoints, suggest Zod validation and persistence logic, prepare tests, and draft project documentation.

*Specific review and corrections made

1. Missing theme tokens:the initial generated screens imported shared colour/spacing/radius tokens that were not present. I added `src/theme/tokens.ts` so the imports resolve and the styling values are centralized.
2. Favourites navigation typing:the first navigation draft reused a Home stack for the Favourites screen and used a type cast. I added a dedicated typed Favourites stack and typed its `FavouritesHome` and `Details` routes instead of relying on that cast.
3. Country card touch behaviour: the favourite control was nested inside a card-level pressable, which could cause the card navigation action to fire when the heart was pressed. I separated the card's main details pressable from the favourite pressable so those actions are independent.
4. Token and favourites storage:I reviewed the storage split so the authentication token is stored using Expo SecureStore, while only favourite country codes use AsyncStorage. The token is not stored in AsyncStorage or MMKV.
5. Tests and documentation:I added tests for search filtering, validation, favourite reducer behaviour and the CountryCard component, and expanded the README to map the implementation to the assignment requirements.

* Student review and responsibility

AI-generated code is not automatically correct. I must understand and review every line I submit, run the TypeScript, ESLint and test commands, verify the app on a real device/emulator, check the actual API responses and persistence behaviour, capture genuine screenshots, and update this file if I make further corrections. I will only claim checks that I have personally run and verified.
