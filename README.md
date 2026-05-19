# راهنمای نصب و راه‌اندازی — TeamWork Transfer
## ویندوز (Windows)

---

## پیش‌نیازها

1. **Node.js 18+** — https://nodejs.org
2. **PostgreSQL 15+** — https://www.postgresql.org/download/windows/
3. **Git** (اختیاری) — https://git-scm.com

---

## مرحله ۱: نصب PostgreSQL

1. دانلود و نصب PostgreSQL
2. رمز عبور postgres را یادداشت کنید
3. بعد از نصب، pgAdmin یا psql را باز کنید:
   ```sql
   CREATE DATABASE teamwork_transfer;
   ```

---

## مرحله ۲: تنظیم پروژه

```cmd
cd teamwork-transfer

:: کپی فایل تنظیمات
copy .env.example .env
```

فایل `.env` را باز کنید و تغییر دهید:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/teamwork_transfer"
JWT_SECRET="یک-کلید-تصادفی-طولانی-بنویسید"
```

---

## مرحله ۳: نصب وابستگی‌ها

```cmd
npm install
```

---

## مرحله ۴: راه‌اندازی دیتابیس

```cmd
:: ایجاد جداول
npm run db:push

:: وارد کردن داده‌های اولیه
npm run db:seed
```

خروجی seed:
```
✅ Seed با موفقیت انجام شد!
👤 کاربران:
   admin / admin123  → مدیر
   ahmad / user123   → کاربر عادی
   viewer / view123  → مشاهده‌کننده
```

---

## مرحله ۵: اجرای برنامه

```cmd
npm run dev
```

مرورگر را باز کنید: **http://localhost:3000**

---

## ورود به سیستم

| نام کاربری | رمز عبور | نقش          |
|------------|----------|--------------|
| admin      | admin123 | مدیر سیستم   |
| ahmad      | user123  | کاربر عادی   |
| viewer     | view123  | مشاهده‌کننده |

---

## ساختار فایل‌ها

```
teamwork-transfer/
├── src/
│   ├── app/
│   │   ├── (auth)/login/       ← صفحه ورود
│   │   ├── (dashboard)/        ← داشبورد و صفحات
│   │   │   ├── dashboard/      ← صفحه اصلی (آیکون‌ها)
│   │   │   ├── active/         ← کارهای در جریان
│   │   │   ├── completed/      ← کارهای انجام‌شده
│   │   │   ├── reports/        ← گزارش‌گیری
│   │   │   ├── users/          ← مدیریت کاربران
│   │   │   └── agents/         ← مدیریت کارگزاران
│   │   └── api/                ← API Routes
│   ├── components/             ← کامپوننت‌ها
│   ├── lib/                    ← توابع کمکی
│   └── types/                  ← تایپ‌های TypeScript
├── prisma/
│   ├── schema.prisma           ← مدل دیتابیس
│   └── seed.ts                 ← داده اولیه
└── .env                        ← تنظیمات محیط
```

---

## دستورات مفید

```cmd
:: مشاهده دیتابیس در مرورگر
npm run db:studio

:: ریست و بازسازی دیتابیس
npx prisma migrate reset
npm run db:seed

:: build نهایی
npm run build
npm start
```

---

## اضافه کردن کاربر جدید

وارد سیستم با admin شوید ← بخش مدیریت کاربران ← کاربر جدید

---

## عیب‌یابی

**خطای اتصال دیتابیس:**
- PostgreSQL service را بررسی کنید (Services → postgresql-x64-15)
- رمز عبور در `.env` را چک کنید

**خطای port 3000:**
```cmd
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```
