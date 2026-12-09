# Harborview Clinic — Healthcare Appointment System

Two modules (Patient + Admin). Node.js + Express backend, **MongoDB Atlas** database, session login.
No Local Storage: login sessions are stored in Atlas (httpOnly cookie in the browser) and all data lives there too.

## Run
1. Open `.env` and paste your Atlas connection string into `MONGO_URI=`
   (Atlas → Connect → Drivers, e.g. `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/harborview`).
   In Atlas, also allow your IP under **Network Access**.
2. Install and start:
   ```
   npm install
   npm start
   ```
3. Open http://localhost:5000

On first start the app creates the admin account and 5 sample doctors.
Admin login: `admin@harborview.com` / `admin123` (change in `.env` before the first start).
Patients sign up from the Sign up page.

## Structure
```
harborview-clinic/
├── .env                  MONGO_URI (empty), SESSION_SECRET, PORT, admin login
├── server.js             Starts Express and connects to Atlas
├── config/
│   ├── db.js             Atlas connection
│   └── seed.js           Creates admin + sample doctors if missing
├── models/               User.js · Doctor.js · Appointment.js
├── middleware/auth.js    Session login, protect, adminOnly
├── routes/               auth.js · doctors.js · appointments.js · admin.js
└── public/               One HTML page + one JS file per page
    ├── index.html        js/index.js         Home + doctors list
    ├── login.html        js/login.js         Log in
    ├── signup.html       js/signup.js        Patient sign up
    ├── book.html         js/book.js          Book / reschedule
    ├── appointments.html js/appointments.js  Patient: my appointments
    ├── admin.html        js/admin.js         Admin dashboard
    ├── js/common.js      Shared: api(), navbar, page guard
    └── css/style.css
```

## API
| Route | Who |
|---|---|
| `POST /api/auth/signup` · `login` · `logout`, `GET /api/auth/me` | public / logged in |
| `GET /api/doctors` | public |
| `POST /api/doctors`, `DELETE /api/doctors/:id` | admin |
| `GET /api/appointments/mine`, `GET /taken`, `POST /`, `PUT /:id` (reschedule) | patient |
| `PUT /api/appointments/:id/status` | patient (cancel own) · admin (any) |
| `GET /api/appointments`, `GET /api/admin/stats` | admin |
