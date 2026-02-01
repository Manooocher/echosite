# راهنمای تست پروژه Chat Application

## آماده‌سازی اولیه

### 1. ایجاد داده‌های تست

```bash
cd echosite
python manage.py setup_test_data
```

این دستور:
- 3 کاربر تست ایجاد می‌کند: `alice`, `bob`, `charlie`
- یک چت خصوصی بین alice و bob ایجاد می‌کند
- یک چت گروهی با 3 عضو ایجاد می‌کند
- پیام‌های نمونه در هر دو چت ایجاد می‌کند

**اطلاعات ورود:**
- Username: `alice` / Password: `alice123`
- Username: `bob` / Password: `bob123`
- Username: `charlie` / Password: `charlie123`

### 2. اجرای سرور Django

```bash
cd echosite
python manage.py runserver
```

سرور روی `http://localhost:8000` اجرا می‌شود.

### 3. اجرای Frontend

```bash
cd frontend
npm run dev
```

Frontend روی `http://localhost:5173` اجرا می‌شود.

## تست‌های پیشنهادی

### تست 1: ورود به سیستم

1. باز کردن `http://localhost:5173`
2. ورود با یکی از کاربران تست (مثلاً `alice` / `alice123`)
3. بررسی نمایش صفحه اصلی با لیست چت‌ها

**انتظار:**
- صفحه لاگین نمایش داده می‌شود
- پس از ورود موفق، لیست چت‌ها نمایش داده می‌شود
- چت خصوصی با Bob و چت گروهی Friends Group نمایش داده می‌شوند

### تست 2: مشاهده پیام‌ها

1. کلیک روی چت خصوصی با Bob
2. بررسی نمایش پیام‌های موجود

**انتظار:**
- پیام‌های قبلی نمایش داده می‌شوند
- پیام‌های alice در سمت راست
- پیام‌های bob در سمت چپ
- زمان ارسال هر پیام نمایش داده می‌شود

### تست 3: ارسال پیام متنی

1. انتخاب یک چت
2. تایپ یک پیام در input
3. کلیک روی دکمه Send یا فشردن Enter

**انتظار:**
- پیام بلافاصله در چت نمایش داده می‌شود
- پیام در سمت راست (چون از کاربر فعلی است)
- پیام به صورت real-time به سایر کاربران ارسال می‌شود (اگر در همان چت باشند)

### تست 4: ارسال تصویر

1. کلیک روی دکمه تصویر (📷) در input
2. انتخاب یک تصویر
3. اضافه کردن caption (اختیاری)
4. کلیک روی Send

**انتظار:**
- Preview تصویر قبل از ارسال نمایش داده می‌شود
- پس از ارسال، تصویر در چت نمایش داده می‌شود
- Caption (در صورت وجود) زیر تصویر نمایش داده می‌شود

### تست 5: ارسال Voice Message

1. کلیک روی دکمه میکروفون (🎤)
2. ضبط صدا (دکمه قرمز نمایش داده می‌شود)
3. کلیک مجدد برای توقف ضبط
4. ارسال خودکار

**انتظار:**
- دکمه ضبط با انیمیشن pulse نمایش داده می‌شود
- تایمر ضبط نمایش داده می‌شود
- پس از ارسال، player صوتی در چت نمایش داده می‌شود
- مدت زمان ضبط نمایش داده می‌شود

### تست 6: جستجو در لیست چت‌ها

1. استفاده از search bar در بالای sidebar
2. جستجو بر اساس نام چت یا محتوای آخرین پیام

**انتظار:**
- لیست چت‌ها فیلتر می‌شود
- فقط چت‌های مطابق با جستجو نمایش داده می‌شوند
- دکمه clear برای پاک کردن جستجو نمایش داده می‌شود

### تست 7: چت گروهی

1. انتخاب چت گروهی "Friends Group"
2. بررسی نمایش پیام‌ها

**انتظار:**
- پیام‌های همه اعضا نمایش داده می‌شوند
- نام کاربر برای پیام‌های دیگران نمایش داده می‌شود
- Avatar برای پیام‌های دیگران در چت گروهی نمایش داده می‌شود

### تست 8: Real-time Messaging (WebSocket)

**برای این تست نیاز به دو مرورگر یا تب مختلف دارید:**

1. در تب اول: ورود با `alice`
2. در تب دوم: ورود با `bob` (در یک مرورگر دیگر یا Incognito)
3. در تب اول: انتخاب چت با bob و ارسال پیام
4. بررسی تب دوم

**انتظار:**
- پیام بلافاصله در تب دوم نمایش داده می‌شود
- بدون نیاز به refresh صفحه
- پیام در لیست چت‌ها به‌روزرسانی می‌شود (last message)

### تست 9: بررسی API Endpoints

می‌توانید از Postman یا curl استفاده کنید:

```bash
# Login
curl -X POST http://localhost:8000/api/chat/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"alice123"}' \
  -c cookies.txt

# Get Current User
curl http://localhost:8000/api/chat/user/ \
  -b cookies.txt

# Get Chats
curl http://localhost:8000/api/chat/chats/ \
  -b cookies.txt

# Get Messages
curl http://localhost:8000/api/chat/chats/{chat_id}/messages/ \
  -b cookies.txt
```

### تست 10: Django Admin

1. ایجاد superuser:
```bash
python manage.py createsuperuser
```

2. باز کردن `http://localhost:8000/admin`
3. ورود با superuser
4. بررسی مدل‌های Chat, Message, ChatMember

**انتظار:**
- امکان مشاهده و مدیریت چت‌ها
- امکان مشاهده و مدیریت پیام‌ها
- امکان مشاهده اعضای چت‌ها

## مشکلات احتمالی و راه‌حل

### مشکل: Frontend لود نمی‌شود
- بررسی کنید که `npm run dev` اجرا شده باشد
- بررسی کنید که پورت 5173 در دسترس باشد

### مشکل: خطای CORS
- بررسی کنید که `CORS_ALLOWED_ORIGINS` در `settings.py` شامل `http://localhost:5173` باشد
- بررسی کنید که `CORS_ALLOW_CREDENTIALS = True` باشد

### مشکل: خطای Authentication
- بررسی کنید که session cookies به درستی ارسال می‌شوند
- بررسی کنید که `credentials: 'include'` در fetch requests وجود دارد

### مشکل: WebSocket متصل نمی‌شود
- بررسی کنید که Django Channels نصب شده باشد
- بررسی کنید که `daphne` یا `runserver` برای ASGI استفاده می‌شود
- بررسی کنید که routing در `routing.py` درست تنظیم شده باشد

### مشکل: فایل‌ها (تصویر/صدا) آپلود نمی‌شوند
- بررسی کنید که `MEDIA_ROOT` و `MEDIA_URL` در `settings.py` تنظیم شده باشند
- بررسی کنید که پوشه `media` وجود دارد و قابل نوشتن است
- بررسی کنید که URL pattern برای serving media files در `urls.py` اضافه شده باشد

## نکات مهم

1. **Database**: در حال حاضر از SQLite استفاده می‌شود. برای production باید به PostgreSQL یا MySQL تغییر دهید.

2. **File Storage**: فایل‌های آپلود شده در پوشه `media/` ذخیره می‌شوند. برای production باید از cloud storage استفاده کنید.

3. **WebSocket**: در حال حاضر از InMemoryChannelLayer استفاده می‌شود. برای production باید از Redis استفاده کنید.

4. **Security**: 
   - در production باید `DEBUG = False` باشد
   - باید `SECRET_KEY` را تغییر دهید
   - باید از HTTPS استفاده کنید
   - باید CORS را محدود کنید

5. **Performance**:
   - برای production باید pagination را بهبود دهید
   - باید caching اضافه کنید
   - باید database indexes را بهینه کنید

## مراحل بعدی توسعه

1. **Authentication**: اضافه کردن JWT یا Token Authentication
2. **File Upload**: اضافه کردن progress bar برای آپلود فایل‌ها
3. **Notifications**: اضافه کردن push notifications
4. **Search**: بهبود جستجو با full-text search
5. **Pagination**: اضافه کردن infinite scroll برای پیام‌ها
6. **Typing Indicators**: نمایش "typing..." هنگام تایپ
7. **Read Receipts**: بهبود سیستم seen/delivered
8. **Message Reactions**: اضافه کردن emoji reactions
9. **File Sharing**: اضافه کردن امکان ارسال فایل‌های دیگر (PDF, DOC, etc.)
10. **Voice/Video Call**: اضافه کردن تماس صوتی/تصویری
