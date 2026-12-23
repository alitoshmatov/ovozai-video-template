# Claude bilan gaplashib video yarating

*[English](README.md)*

Claude'ga g'oyangizni ayting. U faktlarni tekshiradi, ssenariy yozadi, ovoz yozadi, rasmlarni chizadi va subtitr hamda
tovushlari bilan tayyor videoni yig'ib beradi. Yaratish uchun kerak bo'ladigan hamma narsa bir joyda,
[OvozAI](https://ovozai.uz)'da: ovozlar (o'zingizning klonlangan ovozingiz ham), rasmlar, videokliplar va matnga
o'girish. Hammasi bitta kredit balansidan to'lanadi.

`videos/sky-blue` — namuna: osmon nega ko'kligi haqida 30 soniyalik video, narxi 5 708 kredit.

## Boshlash

1. [Claude](https://claude.com/download)'ni o'rnating va **Code** bo'limini oching (pullik tarif kerak, boshlash uchun
   Pro yetadi).
2. Yangi, bo'sh papka tanlang va [tayyor promptni](PROMPT.uz.md) yuboring.

Claude hammasini o'rnatadi, sahifangiz haqida so'raydi va dizaynni rasmlar ko'rsatib birga tanlaydi. OvozAI'ni ulashga
(birinchi ulanishda 1 800 kredit bepul: ikkita rasmli 30 soniyalik videoga yetadi) va xohlasangiz ovozingizni klonlashga
yordam beradi, keyin birinchi videongizni yasaydi. Biror narsa yaratishdan oldin ssenariyni va u necha kredit turishini
ko'rsatadi. Kreditni [shu yerda](https://app.ovozai.uz/buy/api) sotib olasiz.

Yarim yo'lda to'xtab qolsa, papkani yana oching va **«Davom etamiz»** deb yozing. Keyingi video uchun shu papkada yangi
suhbat oching va g'oyangizni bir gapda yozing.

## Bilib qo'ying

- **Narxi.** `npm run plan <nom>` hali yaratilmagan hamma narsaning narxini OvozAI'ning hozirgi narxlari bo'yicha
  chiqaradi. Ovoz va rasmlar arzon, videokliplar qimmatroq, shuning uchun harakatning ko'pi oddiy rasmlardan qilinadi.
  Videoni yig'ish kompyuteringizda bo'ladi va bepul.
- **O'z ovozingiz.** Claude'dan uni klonlab berishni so'rang yoki o'zingiz yozib, faylini bering.
- **O'z rasm va yozuvlaringiz.** Fayllarni Claude'ga bering.
- **O'z uslubingiz.** U `DESIGN.md` faylida: Claude uni birinchi kuni siz bilan yozadi va tuzatishlaringizni qo'shib
  boradi. `CLAUDE.md` — Claude shu papkada qanday ishlashi. Ikkalasini ham o'zgartirishingiz mumkin.
- **Ishlash davomida videoni ko'rish:** `npm run studio`.
- `public/sounds` ichidagi tovushlar shu shablon uchun yaratilgan. Ularni istalgan videoda bepul ishlating.
- Videolar [Remotion](https://remotion.dev) yordamida yig'iladi. U yakka shaxslar va 3 kishigacha bo'lgan
  kompaniyalar uchun bepul, kattaroq kompaniyalarga [litsenziya](https://remotion.dev/license) kerak.
