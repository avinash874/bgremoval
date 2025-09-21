
🖼️ Full Stack AI SaaS App – Background Removal Tool

An AI-powered SaaS application that allows users to upload an image, remove its background using AI, and download the processed image with a transparent background.
Built with MongoDB, Express, React, Node.js (MERN stack) and integrated with Clerk authentication + Razorpay payments.

✨ Features

🔑 User Authentication & Management – Powered by Clerk (login, signup, user profile).

🪄 AI Background Removal – Upload image → remove background → download with transparency.

💳 Credit System – Each background removal consumes 1 credit.

💰 Payment Integration – Buy more credits using Razorpay.

📦 Transaction Tracking – Store payments and credit history in MongoDB.

📦 clipdrop - backgroung remove karne ke liye 

🛠️ Tech Stack
🔹 Frontend (React + Tailwind)

react / react-dom – Core UI

react-router-dom – Routing

@clerk/clerk-react – Authentication & user management

react-toastify – Toast notifications

tailwindcss, @tailwindcss/vite – Styling

🔹 Backend (Node.js + Express)
clipdropapi for bg removal

express – REST API framework

mongoose – MongoDB ODM

dotenv – Environment variable handling

cors – Cross-origin resource sharing

multer – File uploads

form-data – Image form handling

razorpay – Payment gateway integration

jsonwebtoken – Token management (optional, depending on Clerk setup)

svix – Clerk webhooks verification

axios – API calls

nodemon – Auto-restart server during development

🔐 Application Flow

User registers/logs in via Clerk.

New users start with a default credit balance.

Upload image → AI processes → Background removed → Transparent download.

Credits deducted per operation.

Buy credits with Razorpay (Basic, Advanced, Business plans).

Transactions & credits stored in MongoDB.

⚡ Getting Started
📦 Clone the repository
git clone https://github.com/your-username/background-removal-saas.git
cd background-removal-saas

🔧 Backend Setup
cd backend
npm install


Create .env file in /backend with:

PORT=4000
MONGO_URI=your_mongodb_url
CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
CURRENCY=INR


Run server:

npm run dev

🎨 Frontend Setup
cd frontend
npm install


Create .env file in /frontend with:

VITE_BACKEND_URL=http://localhost:4000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key


Run frontend:

npm run dev

🚀 Deployment

Backend: Deploy on Render / Railway / Vercel (serverless).

Frontend: Deploy on Vercel / Netlify.

MongoDB: Use MongoDB Atlas.

Payments: Razorpay live keys in production.