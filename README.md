# CareLink

A full-stack Node.js patient portal prototype for registering with a hospital, booking appointments, and uploading medical reports.

## Run locally

```bash
npm install
npm start
```

Then visit `http://localhost:3000`.

## Product concept

Each patient creates one profile with a selected hospital. The profile is then used to book appointments with doctors from that hospital and to attach reports. Data is saved in `data/db.json`; uploads go into `uploads/`. This is a demonstration app: production use needs authentication, encryption, access controls, audit logs, and a proper database/object store.
