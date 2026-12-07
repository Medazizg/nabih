# من الصفر للـPlay Store — نبيه

## 0) اللي تحتاجو
- حساب Google Play Console (25$ مرّة وحدة) + تحقّق من الهوية (ياخو من يوم لأسبوع)
- مفتاح توقيع (keystore) — **ما تضيّعوش أبداً**
- رابط سياسة خصوصية (الملف `privacy-policy.html` موجود هنا)

## 1) اعمل الـkeystore (مرّة وحدة)
```bash
keytool -genkey -v -keystore nabih-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nabih
```
حطّ `nabih-release.jks` في مجلّد `android/`، ثم انسخ `android/keystore.properties.example`
لـ `android/keystore.properties` وعمّرو بكلمات السرّ.

## 2) ابني ملف AAB (هو اللي يترفع لـPlay)
```bash
npm install
npx cap sync android
cd android && ./gradlew bundleRelease
# النتيجة: android/app/build/outputs/bundle/release/app-release.aab
```
ولا من Android Studio: Build → Generate Signed App Bundle.

## 3) قبل ما ترفع — بدّل هاذم
| وين | شنوّا |
|-----|-------|
| `www/js/config.js` → `ads.testMode` | `false` |
| `www/js/config.js` → `rewardedId` / `interId` | معرّفاتك من AdMob |
| `android/app/src/main/AndroidManifest.xml` | `com.google.android.gms.ads.APPLICATION_ID` |
| `www/js/config.js` → `supabase` | URL + anon key (إذا تحبّ الحسابات تخدم) |
ومن بعد: `npx cap sync android` مرّة أخرى.

## 4) في Play Console
1. **Create app** → الاسم «نبيه — ألغاز وذكاء» → عربي → لعبة → مجّاني
2. **Store listing**: انسخ النصوص من `listing.md`، ارفع:
   - أيقونة: `icon-512.png`
   - صورة مميّزة: `feature-graphic.png`
   - لقطات: `shot-*.png` (8 لقطات جاهزة)
3. **Content rating**: استبيان → Everyone
4. **Data safety**: تبّع الجدول في `listing.md`
5. **Ads**: نعم، التطبيق فيه إعلانات
6. **App content** → Privacy policy: حطّ رابط الصفحة بعد ما ترفعها
7. **Testing → Internal testing**: ارفع الـAAB، زيد إيمايلك كمختبر، جرّب التحميل من الرابط
8. **Production → Create release** → ارفع نفس الـAAB → Review → Start rollout

## 5) بعد النشر
- أوّل مراجعة تاخو من ساعات لأيّام
- AdMob: اربط التطبيق بـPlay (AdMob → Apps → Link to store) باش الإعلانات تخدم مليح
- كل تحديث: زيد `versionCode` في `android/app/build.gradle`

## نصائح للبيع (إذا تحبّ تبيع اللعبة)
- اللي يشري يحتاج: الكود + الـkeystore + حساب AdMob متاعو + صفحة Play
- الأسواق: Codester, CodeCanyon, Flippa, Sellanapp
- اللي يرفع السعر: تطبيق **منشور فعلاً** بتحميلات وتقييمات، ودخل إعلانات مثبّت بـscreenshots من AdMob
