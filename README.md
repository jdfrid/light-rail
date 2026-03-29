# עסקים ליד הרכבת הקלה (תל אביב) — דמו

מערכת לפי מסמכי האפיון: **אתר לגולש** (חיפוש, תחנות, קטגוריות, מפה, עמוד עסק) ו־**API** עם **נקודת כניסה לניהול** (הוספת עסק + אסימון).

פרויקט זה הוא **מאגר Git עצמאי** (לא חלק מ־ebay-deals). אם יצרתם ריפו ריק ב־GitHub:

```bash
# משורש המאגר (אותה תיקייה שבה נמצא README זה)
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

## מה כלול (שלב א׳)

- דף בית עם חיפוש, קיצורי תחנות וקטגוריות, מפת OSM (Leaflet), כרטיסי עסק
- תוצאות חיפוש: פילטרים (תחנה, קטגוריה, פתוח עכשיו), מיון, תצוגת רשימה / מפה / משולבת
- עמוד עסק: תיאור, תחנות סמוכות, זמן הליכה, סימון ממומן, קישורי טלפון / ניווט
- עמוד תחנה ועמוד קו (הקו האדום — נתוני דמו)
- שרת FastAPI + SQLite, נתוני זרע (תחנות דמו ועסקים)
- `POST /api/admin/businesses` עם `Authorization: Bearer <ADMIN_TOKEN>`

## הרצה

### Backend (פורט 8008)

```bash
cd backend
pip install -r requirements.txt
set ADMIN_TOKEN=dev-admin-change-me
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8008
```

אופציונלי: קובץ `.env` ליד `backend/` עם `ADMIN_TOKEN=...` ו־`CORS_ORIGINS=http://localhost:5173`.

### Frontend (פורט 5173)

```bash
cd frontend
npm install
npm run dev
```

ה־Vite מפנה `/api` ל־`http://127.0.0.1:8008`. לפרודקשן הגדירו `VITE_API_URL` לכתובת ה־API.

### ניהול

פתחו `/admin` באתר, הזינו את אותו `ADMIN_TOKEN` כמו בשרת, והוסיפו עסק (לאחר שמירה יחושבו קשרים לתחנות הקרובות).

## מבנה

- `backend/app/` — מודלים, זרע, API ציבורי ומינימלי admin
- `frontend/src/` — דפים ורכיבים (RTL, עברית)

נתוני המפה והתחנות הם **להדגמה בלבד** ואינם מחייבים את תוואי הרשות הרשמי.

## פריסה ל-Render.com

נוספו `Dockerfile` (בניית frontend + הרצת FastAPI), `render.yaml` (Blueprint) ו־`.dockerignore`.

1. דחפו את מאגר `light-rail` ל־GitHub (או GitLab/Bitbucket ש־Render תומכים בהם).
2. ב-[Render Dashboard](https://dashboard.render.com): **New → Blueprint** → בחרו את הריפו ואת הקובץ `render.yaml`.
3. אחרי הפריסה: כתובת האתר תהיה כמו `https://light-rail.onrender.com`. ה־API והאתר **באותו דומיין** (`/api/...` ו־`/`).
4. ב-**Environment** של השירות: העתיקו את `ADMIN_TOKEN` (נוצר אוטומטית מ־Blueprint) לשימוש ב־`/admin`.

בדיקת בריאות: `GET /api/health`.

**הערה:** בשרת חינמי הדיסק עלול להתאפס בין פריסות; SQLite יאוכל מחדש עם נתוני הזרע. לנתונים קבועים בעתיד — PostgreSQL ב־Render.
