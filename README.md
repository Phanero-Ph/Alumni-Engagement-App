<<<<<<< HEAD

# Alumni Engagement App - Developer Documentation

Welcome to the official developer documentation for the Alumni Engagement App. This document provides a comprehensive guide for full-stack developers to understand the project's architecture, features, and maintenance procedures.

**Current Version:** 1.0.0
**Last Updated:** 2025-07-15

---

## 1. Project Overview

The Alumni Engagement App is a modern, feature-rich web platform designed to connect and engage alumni of an educational institution. It serves as a central hub for networking, communication, career development, and staying informed about university news and events.

The application is built to serve three primary user groups:
-   **Alumni**: Graduates who want to connect with peers, find job opportunities, and stay involved with their alma mater.
-   **Administrators**: University staff who manage the community, content, events, and platform settings.
-   **Current Students**: Students who can access the platform for mentorship and to prepare for their transition into the alumni network.

---

## 2. Technology Stack

This application was built entirely within **Hostinger Horizons**, an AI-powered development environment that streamlines the creation of web applications.

-   **Core Platform**: Hostinger Horizons
-   **Development Model**: AI-assisted, low-code/no-code for rapid feature implementation.
-   **Hosting & Infrastructure**: Fully managed by Hostinger, including domain, SSL security, and automated deployments.
-   **Build Tool**: Vite
-   **Frontend Framework**: React 18.2.0
-   **Routing**: React Router 6.16.0
-   **Styling**: TailwindCSS 3.3.2
-   **UI Components**: shadcn/ui (built on Radix UI primitives)
-   **Icons**: Lucide React
-   **Animations**: Framer Motion
-   **Backend & Database**: **Supabase** is integrated for all backend services, including:
    -   **Authentication**: Manages user sign-up, login, and sessions.
    -   **Database**: PostgreSQL for storing all application data (profiles, events, jobs, etc.).
    -   **Storage**: Manages file uploads like profile pictures and event images.
-   **Payment Processing**: Stripe is the recommended integration for handling payments for memberships or event fees.

---

## 3. Running the Application Locally

While Hostinger Horizons provides a live development environment, you can also run the application on your local machine after exporting the code.

### Prerequisites
-   **Node.js**: Version 20.0 or higher.
-   **npm**: Version 10.0 or higher (usually comes with Node.js).

### Setup Instructions
1.  **Export the Project**:
    -   Click the "Hostinger Horizons" dropdown menu at the top-left of the screen.
    -   Select "Export Project" to download a ZIP file of the entire codebase.
    -   Unzip the file on your local machine.

2.  **Install Dependencies**:
    -   Open your terminal or command prompt.
    -   Navigate into the project directory: `cd path/to/your/project`
    -   Run the following command to install all required packages:
        ```bash
        npm install
        ```

3.  **Set Up Environment Variables**:
    -   In the root of the project, create a new file named `.env`.
    -   Copy the contents of the existing `.env` file (if it contains any keys) into your new local `.env` file. This file is used to store sensitive keys, like API credentials for Stripe or other services.
        ```
        VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
        # Add other environment variables as needed
        ```

4.  **Run the Development Server**:
    -   Once the installation is complete, run the following command:
        ```bash
        npm run dev
        ```
    -   This will start the Vite development server. It will typically open the application in your default web browser at `http://localhost:5173`.

You can now edit the code locally, and the browser will automatically update with your changes!

---

## 4. Application Structure

The application is a single-page application (SPA) built with React. The structure is designed to be modular and scalable.

### Pages and Roles

#### User-Facing Pages:
-   **/ (Home)**: Landing page with featured content, upcoming events, and news highlights.
-   **/login** & **/register**: User authentication pages.
-   **/directory**: Searchable directory of all alumni profiles.
-   **/profile/:id**: Public view of an alumnus profile.
-   **/profile/me**: The logged-in user's own editable profile.
-   **/events**: Lists all upcoming and past events.
-   **/events/:id**: Detailed view of a single event with RSVP functionality.
-   **/jobs**: A job board with filterable listings.
-   **/community**: A hub for discussions, posts, and Q&A.
-   **/chat**: Private messaging interface.
-   **/surveys**: Page to participate in active surveys.
-   **/news**: A blog-style section for news and announcements.
-   **/give**: A page dedicated to donations.

#### Admin Panel (`/admin`):
The admin dashboard is a single, tabbed interface accessible only to users with an 'admin' role.
-   **Dashboard**: Overview stats and quick actions.
-   **Users**: Manage all alumni profiles, including editing and status changes.
-   **Events**: Create, edit, and manage all events and view RSVP lists.
-   **Jobs**: Moderate and manage job postings.
-   **Surveys**: Create surveys, manage questions, and view results.
-   **Community**: Moderate posts and comments in the community hub.
-   **News**: Manage all news articles.
-   **Elections (Future)**: A dedicated section to create and manage elections.
-   **Settings**: Configure platform-wide settings like branding and payment gateways.

### Role-Based Access Control (RBAC)
-   **User**: Standard access to all user-facing pages. Can edit their own profile and participate in community features.
-   **Admin**: Has full access to all user-facing pages and the entire `/admin` dashboard. Can perform all CRUD operations on platform data. Access is controlled via the `AdminRoute` component, which checks the user's role from the Supabase session.

---

## 5. Feature Descriptions

-   **User Authentication**: Secure JWT-based authentication handled by Supabase Auth.
-   **Alumni Directory**: Fetches and displays paginated alumni data from the `alumni` table. Includes search and filter functionality.
-   **User Profile**: Users can view profiles and edit their own information, which updates their record in the `alumni` table.
-   **Events Page**: Displays events from the `events` table. RSVP functionality links a user to an event via the `event_registrations` table.
-   **Private Messaging (Chat)**: A real-time chat system using Supabase Realtime subscriptions. Messages are stored in the `messages` and `conversations` tables.
-   **Job Board**: Lists opportunities from the `jobs` table. Users can post jobs, which are then reviewed by admins.
-   **Survey Page**: Admins create surveys (`surveys` table) and questions (`survey_questions`). Users submit responses, which are stored in `survey_responses` and `survey_answers`.
-   **Community Hub**: Users can create posts (`community_posts`) and comments (`community_comments`), which are subject to admin approval.
-   **Give/Donate Button**: A configurable button that links to an external payment gateway (e.g., Stripe) for donations.

---

## 6. Simulated API Endpoints (for Full-Stack Context)

While Horizons manages data fetching via the Supabase client, a traditional full-stack developer can think of the interactions as RESTful API calls. Below are simulated endpoints representing the logic.

**Authentication**: `POST /api/auth/login`
```json
// Request
{
  "email": "developer@example.com",
  "password": "securepassword123"
}
// Response (200 OK)
{
  "token": "ey...",
  "user": { "id": "uuid", "email": "...", "role": "admin" }
}
```

**Get Alumni**: `GET /api/alumni?page=1&limit=20&search=John`
```json
// Response (200 OK)
{
  "data": [
    { "id": "uuid", "firstName": "John", "lastName": "Doe", "graduationYear": 2015 }
  ],
  "pagination": { "currentPage": 1, "totalPages": 10 }
}
```

**Update Profile**: `PUT /api/alumni/:userId`
```json
// Request (with auth token)
{
  "professional_info": { "company": "New Corp", "title": "Senior Developer" }
}
// Response (200 OK)
{
  "message": "Profile updated successfully."
}
```

**Submit Survey**: `POST /api/surveys/:surveyId/responses`
```json
// Request (with auth token)
{
  "answers": [
    { "questionId": "uuid-q1", "answerValue": "Excellent" },
    { "questionId": "uuid-q2", "answerValues": ["React", "TailwindCSS"] }
  ]
}
// Response (201 Created)
{
  "message": "Survey submitted successfully."
}
```

---

## 7. Adding New Features

Developing new features in Hostinger Horizons is an AI-assisted process.
1.  **Prompt the AI**: Clearly describe the feature you want to build. For example: "Create a new page called 'Mentorship' where alumni can sign up as mentors and students can request mentorship."
2.  **Specify Components**: Break down the request into smaller parts. "The page should have a form for mentor sign-up and a searchable list of available mentors."
3.  **Define Data Structure**: If the feature requires new data tables, describe the schema in your prompt. "The mentor profile should include fields for expertise, availability, and contact info. This should be a new table in Supabase called `mentors`."
4.  **Review and Refine**: The AI will generate the necessary files (components, pages, routes). Review the generated code and provide feedback or request modifications.
5.  **Connect to UI**: Add navigation links to the new page in `src/components/Navbar.jsx` or the admin settings for dynamic navigation.

---

## 8. Maintenance Instructions

-   **User Management**: Regularly review new user registrations and clearance requests in the admin panel to ensure data integrity.
-   **Content Moderation**: Periodically check the Community Hub and Job Board for inappropriate content.
-   **Backups**: While Supabase handles database backups, it's good practice to periodically export critical data (like user lists) using the export functionality in the admin panel.
-   **Dependency Updates**: Use `npm outdated` to check for outdated packages and update them carefully, testing for breaking changes.

---

## 9. Limitations & Considerations

-   **No Custom Backend Code**: All server-side logic is handled through Supabase's services (Database Functions, Triggers, RLS policies). You cannot write and deploy a custom backend (e.g., Node.js/Express).
-   **Data Storage**: All persistent data is stored in the integrated Supabase database. `localStorage` is used only for non-critical UI state, like theme preferences.
-   **External Integrations**: While many services can be integrated on the client-side (like Stripe.js), complex server-to-server integrations may require a Supabase Edge Function.

---

## 10. Developer Notes & Suggestions

-   **Code Cleanliness**: Although AI-generated, the code should be maintained to a high standard. Refactor large components and create reusable hooks where appropriate.
-   **Version Control**: If you export the code to a private GitHub repository, use standard Git practices: feature branches for new development, pull requests for code reviews, and descriptive commit messages.
-   **Supabase CLI**: For advanced database management, consider using the Supabase CLI to manage migrations and local development.

---

## 11. Future Feature Roadmap

### Elections Module
The next major feature planned is an **Elections Module**.
-   **Functionality**: Admins will be able to create election events, define positions, and add candidates. Users will be able to view candidate profiles and cast a single, secure vote for each position.
-   **Integration Plan**:
    1.  **Database**: Add new tables: `elections`, `positions`, `candidates`, and `votes`.
    2.  **Admin UI**: Add a new "Elections" tab in the admin panel for full CRUD management.
    3.  **User UI**: Create a new `/elections` page for users to view and participate in active elections.
    4.  **Security**: Implement Row Level Security (RLS) policies in Supabase to ensure users can only vote once and that results are hidden until the election ends.

---

## 12. Changelog

-   **v1.0.0 (2025-07-15)**
    -   Initial release of the Alumni Engagement App.
    -   Core features implemented: Auth, Directory, Events, Jobs, Community, Surveys, News, and Admin Panel.
    -   Supabase integration for backend and database.
=======
# Alumni-Engagement-App
>>>>>>> 36d8cebf28f59f4551636500e639693ca0ca9920
