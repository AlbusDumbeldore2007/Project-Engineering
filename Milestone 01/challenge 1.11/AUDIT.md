# Pre-Refactor Audit

## 1. Meaningless Variable Names

Several variables have vague or single-letter names that make the code difficult to understand.

- `x` is used as the confession ID counter.
- `d` represents the request body.
- `r` represents request parameters.
- `t` represents the operation being performed.
- `arr` represents the sorted list of confessions.
- `tmp` represents a newly created confession.
- `i` represents a confession ID.
- `cat` represents a category.
- `cats` represents the list of valid categories.
- `stuff` represents filtered confessions.
- `handler` represents the index of a confession to delete.
- `res2` represents the deleted confession array.
- `fn` is used as a callback variable without a descriptive name.

These names should be replaced with names that clearly describe the data they contain.

---

## 2. Monolithic handleAll() Function

The `handleAll()` function handles multiple unrelated responsibilities.

It currently contains logic for:

- Creating confessions
- Validating confession data
- Generating IDs
- Getting all confessions
- Getting one confession
- Filtering by category
- Deleting confessions
- Checking the delete token
- Sending HTTP responses
- Logging information

The function should be split into smaller single-responsibility functions.

---

## 3. Everything Is Inside app.js

The application setup, routes, validation, business logic, data manipulation, authentication and server startup are all contained in one file.

This makes the application difficult to understand and maintain.

The code should be separated into routes, controllers and services.

---

## 4. Business Logic Is Mixed With Routes

The routes directly call `handleAll()` and pass strings such as:

- `create`
- `getAll`
- `getOne`
- `getCat`
- `del`

The route layer should only receive the request and delegate it to the appropriate controller.

Business logic should not be handled directly by the route definitions.

---

## 5. Hardcoded Configuration Values

Several configuration values are hardcoded in the application.

Examples include:

- Port number `3000`
- API base path `/api/v1`
- Delete authentication token `supersecret123`

These values should be moved into environment variables where appropriate.

---

## 6. Hardcoded Delete Token

The delete operation directly contains:

`supersecret123`

inside the source code.

This is a security and maintainability problem because sensitive configuration should not be embedded directly in application logic.

The token should be read from an environment variable.

---

## 7. Duplicate Category Lists

The valid categories are declared more than once:

```js
["bug", "deadline", "imposter", "vibe-code"]