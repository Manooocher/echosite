# راهنمای اجرای سرور

## مشکل: ERR_CONNECTION_REFUSED

این خطا یعنی Django server در حال اجرا نیست یا به آن متصل نمی‌شود.

## مراحل اجرا

### مرحله 1: اجرای Django Server

**گزینه 1: با runserver (برای API فقط - WebSocket کار نمی‌کند)**

```bash
cd echosite
python manage.py runserver
```

**گزینه 2: با daphne (پیشنهادی - برای API و WebSocket)**

```bash
cd echosite
pip install daphne
daphne -b 127.0.0.1 -p 8000 echosite.asgi:application
```

**⚠️ مهم:** 
- برای WebSocket، باید از `daphne` استفاده کنید
- اگر فقط API می‌خواهید، `runserver` کافی است
- سرور باید روی `http://127.0.0.1:8000/` یا `http://localhost:8000/` اجرا شود

**خروجی مورد انتظار (daphne):**
```
2025-01-31 22:00:00 [INFO] Starting server at tcp:port=8000:interface=127.0.0.1
2025-01-31 22:00:00 [INFO] HTTP/2 support not enabled (install the http2 and tls Twisted extras)
2025-01-31 22:00:00 [INFO] Configuring endpoint tcp:port=8000:interface=127.0.0.1
2025-01-31 22:00:00 [INFO] Listening on TCP address 127.0.0.1:8000
```

### مرحله 2: اجرای Frontend

**در ترمینال دوم (جدید):**

```bash
cd frontend
npm run dev
```

**خروجی مورد انتظار:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### مرحله 3: تست اتصال

1. باز کردن مرورگر
2. رفتن به `http://localhost:8000/api/chat/user/`
3. باید یک خطای JSON ببینید (این طبیعی است چون لاگین نیستید)
4. اگر خطای `ERR_CONNECTION_REFUSED` می‌بینید، یعنی Django server در حال اجرا نیست

## بررسی مشکلات

### مشکل 1: پورت 8000 در حال استفاده است

**راه حل:**
```bash
# استفاده از پورت دیگر
python manage.py runserver 8001

# سپس در api.ts تغییر دهید:
# const API_BASE_URL = 'http://localhost:8001/api/chat';
```

### مشکل 2: خطای Import

**راه حل:**
```bash
# نصب dependencies
pip install -r requirements.txt
```

### مشکل 3: خطای Database

**راه حل:**
```bash
# اجرای migrations
python manage.py migrate

# ایجاد داده‌های تست
python manage.py setup_test_data
```

## تست سریع

برای تست سریع که سرور در حال اجرا است:

```bash
# در ترمینال جدید
curl http://localhost:8000/api/chat/user/
```

اگر خطای `Connection refused` می‌بینید، یعنی سرور در حال اجرا نیست.

## مشکل: 403 Forbidden هنگام ارسال پیام

اگر هنگام ارسال پیام خطای 403 می‌بینید:

1. **بررسی کنید که کاربر member چت است:**
   - هر کاربر فقط می‌تواند به چت‌هایی که member آن است پیام بفرستد
   - برای تست، با کاربر `bob` یا `alice` لاگین کنید

2. **بررسی کنید که session حفظ شده است:**
   - اگر session از دست رفته، logout و دوباره login کنید
   - مطمئن شوید که `credentials: 'include'` در fetch requests وجود دارد

3. **بررسی کنید که Django server با daphne اجرا شده است:**
   - برای WebSocket و بهتر کار کردن session، از `daphne` استفاده کنید

## نکات مهم

1. **همیشه ابتدا Django server را اجرا کنید**، سپس Frontend
2. **Django server باید در ترمینال جداگانه اجرا شود**
3. **هر دو باید همزمان در حال اجرا باشند**
4. **اگر Django server را بستید، Frontend کار نمی‌کند**
5. **برای WebSocket، از `daphne` استفاده کنید نه `runserver`**
