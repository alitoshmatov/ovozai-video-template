# Claude bilan gaplashib video yarating

*[English](README.md)*

Claude'ga g'oyangizni ayting va uslubni tanlang. U faktlarni tekshiradi, ssenariy yozadi, har bir sahnani chizadi va
subtitr hamda tovushlari bilan tayyor videoni yig'ib beradi. Ovoz va rasmlar [OvozAI](https://ovozai.uz)'dan.

![O'n bitta uslub: 3D, kollaj, piksel, komiks, neon, doska, chizma, daftar, katta harf, telefon, rasmlar](public/styles/all.jpg)

## Boshlash

1. [Claude](https://claude.com/download)'ni o'rnating va **Code** bo'limini oching (pullik tarif kerak, boshlash uchun
   Pro yetadi).
2. Yangi, bo'sh papka tanlang va shuni yuboring, oxiriga g'oyangizni yozib:

```text
Menga qisqa video yasab ber.
Shablonni yuklab ol: https://github.com/alitoshmatov/ovozai-video-template/archive/refs/heads/main.zip, ichidagi fayllarni shu papkaga joyla va START.md bo'yicha ishla.
G'oyam: (video nima haqida bo'lishini shu yerga yozing)
```

Claude uslublarni ochib ko'rsatadi, siz raqamini yozasiz. OvozAI sahifasi o'zi ochiladi, kirib **Ulash**ni bosasiz.
Claude ssenariyni va narxini ko'rsatadi, siz «ha» deysiz. Qolganini o'zi qiladi.

Yarim yo'lda to'xtab qolsa, papkani yana oching va **«Davom etamiz»** deb yozing. Keyingi video uchun shu papkada yangi
suhbat oching va g'oyangizni bir gapda yozing.

## Bilib qo'ying

- **Narxi.** OvozAI'ga birinchi ulanishda 1 800 kredit bepul. Kod bilan chiziladigan uslublarda (kollaj va rasmlardan
  boshqa hammasi) faqat ovozga kredit ketadi, bir daqiqasi 400 kreditcha. Bitta rasm 500 kredit, videoklip soniyasi 800
  dan. Videoni yig'ish kompyuteringizda bo'ladi va bepul. Kreditni [shu yerda](https://app.ovozai.uz/buy/api) olasiz.
- **O'z ovozingiz.** Claude'ga ayting: uni bepul klonlasa bo'ladi yoki o'zingiz yozib, faylini berasiz.
- **O'z rasmlaringiz.** Fayllarni Claude'ga bering.
- **Kalitingiz** shu papkadagi `.env` faylida turadi. Papkani birovga bersangiz, o'sha faylsiz bering.
- **Ishlash davomida videoni ko'rish:** `npm run studio`.
- `public/sounds` ichidagi tovushlar shu shablon uchun yaratilgan. Ularni istalgan videoda bepul ishlating.
- Videolar [Remotion](https://remotion.dev) yordamida yig'iladi. U yakka shaxslar va 3 kishigacha bo'lgan
  kompaniyalar uchun bepul, kattaroq kompaniyalarga [litsenziya](https://remotion.dev/license) kerak.
