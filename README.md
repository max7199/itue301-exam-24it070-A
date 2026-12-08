# SwiftParcel - AWDF Exam - 24IT070


## Frontend Run Instructions

```bash
cd frontend
npm install
npm run dev
```

## Bundle Size Evidence (Task 2 Preparation)

- **Before (`AgentPanel` eager import):** `dist/assets/index-DQTB8DYF.js` — `271.15 kB` (`85.81 kB` gzip)
- **After (`React.lazy` + `Suspense` for `AgentPanel`):**
  - `dist/assets/index-CewHv7Rz.js` — `272.22 kB` (`86.25 kB` gzip)
  - `dist/assets/AgentPanel-q8hlEEf4.js` — `0.32 kB` (`0.23 kB` gzip)
