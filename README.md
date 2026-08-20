# Chatters

This is just a silly little project that i've done for fun and knowledge. It's a simple (still local, not yet deployed) web chat application featuring 1-on-1 private messaging and secure user authentication using google
*   Private Chat Rooms: Utilizes Firestore subcollections and unique combined UIDs to create isolated 1-on-1 messaging environments
*   Secure Authentication: Integrated Google Sign-In using Firebase Authentication
*   Real-Time Database: Live message syncing and instant dynamic contact list updates
*   Frontend Framework: Built with React and standard JavaScript, via Vite
*   Styling: Fully styled with Tailwind CSS

## Database Architecture

The application uses Firebase Firestore

## Setup Instructions

1.  **Clone the repository** and open your terminal inside the project folder (`cd chatters`).
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Configure Environment Variables:**
    *   Create a `.env` file in the root directory.
    *   Add your Firebase project credentials to securely connect your local environment:
        ```env
        VITE_FIREBASE_API_KEY="your_api_key_here"
        VITE_FIREBASE_AUTH_DOMAIN="your_auth_domain_here"
        VITE_FIREBASE_PROJECT_ID="your_project_id_here"
        VITE_FIREBASE_STORAGE_BUCKET="your_storage_bucket_here"
        VITE_FIREBASE_MESSAGING_SENDER_ID="your_messaging_sender_id_here"
        VITE_FIREBASE_APP_ID="your_app_id_here"
        VITE_FIREBASE_MEASUREMENT_ID="your_measurement_id_here"
        ```
4.  **Start the development server:**
    ```bash
    npm run dev
    ```
5.  **Open your browser** to `http://localhost:5173` to view the web application.

