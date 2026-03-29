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

נוספו `Dockerfile`, `render.yaml` (Blueprint) ו־`.dockerignore`. אי אפשר לפתוח את חשבון Render בשבילך — אחרי הדחיפה ל־GitHub מבצעים את הצעדים הבאים פעם אחת:

1. היכנסו ל-[Render Dashboard](https://dashboard.render.com) (או הירשמו).
2. חברו את GitHub: **Account Settings → Git Provider → Connect GitHub**, והתקינו את אפליקציית Render על ארגון/משתמש שבו נמצא הריפו [jdfrid/light-rail](https://github.com/jdfrid/light-rail).
3. **לפתוח את מסך ה-Blueprints וליצור פריסה מהקובץ `render.yaml`:**
   - בצד שמאל של ה-Dashboard יש תפריט. לחפש את **Blueprints** (לפעמים תחת תפריט «More» או סמל ☰ אם התפריט מכווץ).
   - ללחוץ **Blueprints**.
   - בפנים ללחוץ על הכפתור **New Blueprint Instance** (או **New** ליד Blueprints — ניסוח דומה: יצירת שירותים מתוך קובץ `render.yaml` שב-Git).
   - זה *לא* אותו דבר כמו «Web Service» רגיל: כאן Render קורא את `render.yaml` מהריפו ויוצר את מה שמוגדר שם (אצלנו — שירות Web אחד בשם `light-rail`).
4. במסך שיופיע: לבחור את הריפו **`jdfrid/light-rail`** (או לחבר אותו אם הוא לא מופיע — ודאו שסיימתם סעיף 2). לבחור ענף **`main`**. Render אמור להציג שימוש ב־`render.yaml` בשורש הריפו.
5. אשרו את יצירת השירות (שם ברירת מחדל: `light-rail`, אזור `Frankfurt`, תוכנית Free).
6. המתינו לסיום **Build** ו־**Deploy** (כמה דקות בפעם הראשונה).
7. פתחו את כתובת ה־`.onrender.com` של השירות. ב־**Environment** של אותו Web Service העתיקו את `ADMIN_TOKEN` (נוצר אוטומטית) לשימוש ב־`/admin`.

בדיקת בריאות: `GET /api/health`. ה־API והאתר באותו דומיין (`/api/...`, `/`).

**הערה:** בשרת חינמי הדיסק מתאפס; SQLite יתמלא מחדש מנתוני הזרע. לנתונים קבועים — PostgreSQL ב־Render.
