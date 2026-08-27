# Refactoring Changes

## Variable Renames

| Old Name | New Name | Why |
|---|---|---|
| `x` | `confessionIdCounter` | Clearly describes that the variable stores the confession ID counter |
| `d` | `confessionData` | Clearly describes the request body containing confession data |
| `r` | `routeParams` | Clearly describes the route parameters |
| `t` | `operation` | Clearly describes the operation being handled |
| `arr` | `sortedConfessions` | Clearly describes the sorted confession collection |
| `tmp` | `newConfession` | Clearly describes the newly created confession |
| `i` | `confessionId` | Clearly describes the confession ID |
| `cat` | `category` | Clearly describes the requested category |
| `cats` | `validCategories` | Clearly describes the list of allowed categories |
| `stuff` | `categoryConfessions` | Clearly describes confessions filtered by category |
| `handler` | `confessionIndex` | Clearly describes the index of the confession being deleted |
| `res2` | `deletedConfessions` | Clearly describes the result of the delete operation |
| `fn` | `confession` | Clearly describes the individual confession being searched |
| `x` | `confession` | Clearly describes the individual confession being filtered |

## Function Splits

### `handleAll()` split into:

- `createConfession()` - validates and creates a new confession
- `getAllConfessions()` - retrieves all confessions sorted by creation date
- `getConfessionById()` - retrieves a confession using its ID
- `getConfessionsByCategory()` - retrieves confessions for a category
- `deleteConfession()` - validates the delete token and removes a confession

### Why

The original `handleAll()` function contained five different responsibilities. Splitting these operations into separate functions makes the code easier to understand, maintain, and test.

The `handleAll()` function now only delegates each operation to the appropriate function.

## MVC Structure

### Routes

Created `routes/confessionRoutes.js` to define the API endpoints and delegate requests to controllers.

The routes are responsible only for receiving HTTP requests and passing them to the appropriate controller.

### Controllers

Created `controllers/confessionController.js` to extract request data, call the appropriate service, and send HTTP responses.

The controllers are responsible for handling the HTTP request and response layer.

### Services

Created `services/confessionService.js` to contain the confession business logic and in-memory data operations.

The services are responsible for the actual confession operations, including creating, retrieving, filtering, and deleting confessions.

### Why

The original application placed routing, request handling, and business logic inside `app.js`.

Separating these responsibilities into routes, controllers, and services makes the codebase easier to understand, maintain, and test.

## Refactoring Goal

The goal of this refactoring is to improve the structure and readability of the application while preserving its existing behavior and API responses.

The following refactoring moves have been completed so far:

- Pre-refactor audit completed
- Meaningless variables renamed
- `handleAll()` split into single-responsibility functions
- MVC structure introduced with routes, controllers, and services

Further refactoring will continue with environment variables, inline comments, testing, deployment, and documentation.
## Environment Variables

Moved hardcoded configuration values out of the application source code.

- The hardcoded port `3000` was moved to the `PORT` environment variable.
- The hardcoded delete token was moved to the `DELETE_TOKEN` environment variable.
- Added `.env` for local environment configuration.
- Added `.env.example` as a safe template for required environment variables.
- Added `.env` to `.gitignore` so the real secret is not committed.

### Why

Hardcoded configuration values make the application harder to configure and can expose sensitive information in the source code.

Using environment variables keeps configuration separate from the application code and allows different values to be used in different environments.

## Inline Comments

Added a small number of inline comments to explain non-obvious behavior.

Comments were added for:
- Maintaining unique confession IDs during the lifetime of the in-memory process.
- Sorting the main confession collection so newer confessions appear first.
- Presenting category results in the intended order.
- Protecting deletion with the configured environment-based delete token.

### Why

The comments explain the intent behind non-obvious behavior without adding comments to code that is already self-explanatory.  
## Testing

Tested the refactored API after completing the MVC and environment variable changes.

| Operation | Result |
|---|---|
| GET all confessions | Passed |
| POST create confession | Passed |
| GET confession by ID | Passed |
| GET confessions by category | Passed |
| DELETE confession with delete token | Passed |
| Verify deletion | Passed |

### Test Data

A test confession was created using:

- Text: `Testing the refactored API`
- Category: `bug`

The confession was successfully retrieved by ID, retrieved by category, deleted using the configured delete token, and then verified as deleted.

### Result

All tested API operations continued to work after the refactoring, confirming that the existing behavior was preserved. 