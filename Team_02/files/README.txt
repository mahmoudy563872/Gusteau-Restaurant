Gusteau Restaurant - Modern Dining Experience
==========================================

Project Overview
----------------
Gusteau is a full-stack web application for a modern restaurant. It features a beautiful, responsive frontend connected to a robust Node.js/Express/MongoDB backend. Users can browse the menu, manage a shopping cart, save favorites, and book reservations.

Core Features (10 Working Features)
-----------------------------------
1.  Dynamic Product Listing: Browsing popular dishes on the home page and the full menu.
2.  Live Menu Filtering: Real-time searching and category filtering on the Menu page.
3.  Authentication System: Complete Signup and Login flow with JWT token management.
4.  Shopping Cart: Add items, manage quantities, and see live price calculations.
5.  Favorites System: Save your favorite meals to a dedicated list (requires login).
6.  Reservation System: Book a table through an interactive form with date/time selection.
7.  Admin Dashboard: Secure dashboard for administrators to manage products and orders.
8.  Theme Toggle: Switch between Light and Dark modes (preference saved via cookies).
9.  Live Notification System: Custom toast notifications for all user actions.
10. Persistent Sessions: Stay logged in across page refreshes using localStorage.

Technical Implementation (The 10 Outlines)
------------------------------------------
1. Objects & Classes: Modeled data using structured object literals (e.g., normalizeProduct in api.js).
2. Arrays & Array Methods: Heavily utilized map(), filter(), and reduce() for data display.
3. DOM Manipulation: Dynamically creating food cards and updating UI states (e.g., renderHome in index.js).
4. Event Listeners: Using addEventListener() for all interactions (e.g., setupGlobal in shared.js).
5. Functions: Modular code with specific responsibilities (e.g., notify(), updateBadge()).
6. localStorage: Persisting the cart, user session, and auth tokens.
7. Cookies: Storing user theme preference (Light/Dark) in browser cookies.
8. Conditional Logic & Validation: Strict validation for login, signup, and reservations.
9. Error Handling: All API interactions are wrapped in try...catch blocks for robustness.
10. Dynamic UI & User Feedback: Live cart counters and immediate feedback via toasts.

How to Run
----------
1.  Navigate to the 'backend' folder.
2.  Run 'npm install' then 'npm run seed'.
3.  Run 'npm run dev' to start the server at http://localhost:5000.
4.  Open 'index.html' in the root folder using Live Server (or any HTTP server).

=================================

Information : 

Name : Mahmoud Fawzy Mahmoud            ID : 202302484
Name : Nadine Sady Abdo                 ID : 202302428
 