# Mini Note App 📝🔒

A minimalist, highly secure, offline-first note-taking application built with the MERN stack (MongoDB, Express, Node.js). 

## 🌟 Key Features

*   **Offline-First Architecture**: Notes are instantly saved to the browser's `localStorage` allowing you to type without any lag and ensuring data isn't lost if the internet drops.
*   **Smart Background Sync**: Uses a debounce mechanism to automatically sync local notes to the MongoDB cloud database 1.5 seconds after you stop typing.
*   **Passkey Authentication**: Secure login system requiring an Email and a strict Passkey. Passkeys are strongly encrypted using `bcryptjs`.
*   **Zero-Recovery Policy**: For ultimate privacy, there is no "Forgot Password". If you lose the passkey, the notes cannot be decrypted or accessed.
*   **Clean UI**: A beautiful, distraction-free Light Theme inspired by Apple Notes. Fully responsive for Mobile, Tablet, and Desktop.

## 🛠️ Tech Stack

*   **Frontend**: HTML5, CSS3 (Custom Clean Light Theme), Vanilla JavaScript (DOM Manipulation, LocalStorage, Fetch API).
*   **Backend**: Node.js, Express.js.
*   **Database**: MongoDB (Mongoose ORM).
*   **Security**: `bcryptjs` for passkey hashing, `cors` for cross-origin protection.

## 🚀 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone <your-repo-link>
   cd Mini_Note
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/mini_note
   ```

4. **Start the server:**
   ```bash
   node server.js
   ```

5. **Open in Browser:**
   Visit `http://localhost:5000`

## 📁 Project Structure

```text
Mini_Note/
├── models/
│   ├── Note.js         # Mongoose schema for Notes
│   └── User.js         # Mongoose schema for Users
├── public/
│   ├── index.html      # Main UI (Auth & Note Editor)
│   ├── script.js       # Frontend logic (Sync, LocalStorage)
│   └── style.css       # Clean Light Theme styles
├── routes/
│   ├── auth.js         # Authentication API (Login/Signup)
│   └── notes.js        # Notes CRUD & Sync API
├── .env                # Environment variables (Ignored in Git)
├── package.json        # Dependencies
└── server.js           # Main Express server entry point
```

## 👨‍💻 Author
Built by [PriyaChaudharyCoder]
