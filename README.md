# Fazaa API (backend)

Fazaa is a website where people in Bahrain post small tasks they need help with, like "design a 5V circuit for 5 BD" or "help me lift a sofa, 3 BD per hour". Other users apply to help. The task owner reviews the applicants and accepts or rejects them. After the task is done, both sides rate each other. Owners can be individuals or companies.

This repo is the **Express + MongoDB API**. The React app is in [fazaa-frontend](https://github.com/electricali1/fazaa-frontend).

**Live API:** https://fazaa-backend-sqr9.onrender.com
**Live site:** https://fazaa-bh.netlify.app

## Tech used

- Node.js, Express
- MongoDB Atlas with Mongoose
- JWT (jsonwebtoken) for login, bcrypt for hashing passwords
- cors, morgan, dotenv

## ERD

![Fazaa ERD](docs/erd.png)

## Models

| Model | What it stores |
| --- | --- |
| **User** | username, email, hashed password, accountType (`individual` or `company`), companyName and crNumber (companies only), whatsappNumber, bio, skills, area, ratingAvg, ratingCount. The password is never sent back in JSON. |
| **Category** | The main categories, like Electrical Engineering, Programming, Delivery. Filled by the seed script. |
| **Task** | owner, category, title, description, tags, paymentType (`per_task` or `per_hour`), price in BD, estimatedTime in minutes, workersNeeded, area, locationLink (optional Google Maps link), scheduledFor, deadline, status (`open`, `full`, `done`) and isDeleted. |
| **Application** | A helper applying to a task: task, helper, message, proposedPrice, status (`pending`, `accepted`, `rejected`). A user can apply only once per task. |
| **Review** | task, reviewer, reviewee, rating (1 to 5), comment. One review per person per task. |
| **Notification** | user, task, type (`new_application`, `application_accepted`, `application_rejected`, `new_review`), message, isRead. |

All models have `createdAt` and `updatedAt` timestamps.

## Business rules

- Deleting a task is a **soft delete**: we set `isDeleted: true` so its applications and reviews still point to a real task. Deleted tasks never show in lists.
- You can't apply to your own task, or apply twice. A helper can edit or withdraw an application only while it is **pending**.
- The owner accepts helpers one by one. When the accepted count reaches `workersNeeded`, the task becomes **full**.
- Reviews are allowed only after the task is **done**, and only between the owner and an accepted helper. Each review updates the reviewee's `ratingAvg` and `ratingCount`.
- A notification is created when someone applies, when an application is accepted or rejected, and when someone gets a review.

## API routes

Protected routes need the header `Authorization: Bearer <token>`. Errors always look like `{ "err": "message" }`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/sign-up` | No | Create an account, returns a token |
| POST | `/auth/sign-in` | No | Log in, returns a token |
| GET | `/auth/me` | Yes | The logged-in user from the token |
| GET | `/categories` | No | All categories, sorted by name |
| GET | `/tasks` | No | Open and full tasks. Query: `search`, `category`, `paymentType`, `area`, `sort` (`newest`, `oldest`, `price_high`, `price_low`) |
| GET | `/tasks/mine` | Yes | Tasks I posted |
| GET | `/tasks/:taskId` | No | One task with its owner and category |
| POST | `/tasks` | Yes | Create a task |
| PUT | `/tasks/:taskId` | Owner | Edit a task |
| DELETE | `/tasks/:taskId` | Owner | Soft delete a task |
| PATCH | `/tasks/:taskId/done` | Owner | Mark a task as done |
| POST | `/tasks/:taskId/applications` | Yes | Apply to a task |
| GET | `/tasks/:taskId/applications` | Owner | See the applicants of my task |
| GET | `/applications/mine` | Yes | My applications |
| PUT | `/applications/:applicationId` | Helper | Edit my application (pending only) |
| DELETE | `/applications/:applicationId` | Helper | Withdraw my application (pending only) |
| PATCH | `/applications/:applicationId/accept` | Owner | Accept a helper |
| PATCH | `/applications/:applicationId/reject` | Owner | Reject a helper |
| POST | `/tasks/:taskId/reviews` | Owner / helper | Rate the other side after the task is done |
| GET | `/users/:userId` | No | Public profile (no password, no email) |
| PUT | `/users/:userId` | That user | Edit my own profile |
| GET | `/users/:userId/reviews` | No | Reviews this user received |
| GET | `/notifications` | Yes | My latest 30 notifications |
| PATCH | `/notifications/read-all` | Yes | Mark all my notifications as read |
| PATCH | `/notifications/:notificationId/read` | Yes | Mark one notification as read |

## Run it locally

1. Clone the repo and install packages:

   ```bash
   git clone https://github.com/electricali1/Fazaa-backend.git fazaa-backend
   cd fazaa-backend
   npm install
   ```

2. Create a `.env` file in the root folder:

   ```
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=any-long-secret-text
   PORT=3000
   CLIENT_URL=http://localhost:5173
   ```

   `CLIENT_URL` is the frontend address allowed by CORS. On the live server set it to the Netlify link.

3. Add the categories once:

   ```bash
   npm run seed
   ```

4. Start the server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000. You should see `{ "message": "Fazaa API is running" }`.

## Future features

- In-app chat between the owner and the helper
- Sub-categories (Engineering > Electronics > Circuit design)
- Online payment with BenefitPay, holding the money until the task is done
- Map view for in-person tasks, and verified company badges

## Team

- **Ali** ([electricali1](https://github.com/electricali1)): backend setup, models and ERD, authentication, tasks API, deployment
- **Mahdi** ([Mahdawi24](https://github.com/Mahdawi24)): applications API, reviews and users API, notifications API
