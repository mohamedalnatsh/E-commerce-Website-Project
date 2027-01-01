# إكسكلوسيف | واجهة متجر إلكتروني

<div dir="ltr">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![Font Awesome](https://img.shields.io/badge/Font%20Awesome-528DD7?style=flat-square&logo=fontawesome&logoColor=white) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

</div>

🌐 [English](README.md)

واجهة متجر إلكتروني متعددة الصفحات: تسجيل الدخول، وصفحة رئيسية بعروض سريعة وتصنيفات، مع صفحات السلة والمفضلة والحساب ومن نحن والتواصل.

**[افتح النسخة الحية](https://mohamedalnatsh.github.io/E-commerce-Website-Project/)**

---

## نظرة عامة

واجهة متجر كاملة بـ HTML وCSS فقط. تغطي الصفحات رحلة العميل كاملة: تسجيل الدخول، والتصفح في الصفحة الرئيسية ببانر قسيمة وعروض سريعة وقائمة تصنيفات، ثم السلة والمفضلة والحساب ومن نحن والتواصل. هي دراسة للواجهة الأمامية: الصفحات مترابطة ومنسّقة، لكن لا شيء موصول بسلة أو بخلفية.

## المميزات

- **الصفحة الرئيسية** (`home.html`): بانر قسيمة، شبكة عروض سريعة بعدّادات وتقييمات، صف تصنيفات، وشريط منتجات.
- **صفحات الدخول**: `index.html` لتسجيل الدخول و`sign_up.html` لإنشاء حساب.
- **صفحات التسوّق**: `cart.html` و`wishlist.html` و`account.html`.
- **صفحات المعلومات**: `about.html` و`contact.html` مع تنسيق نموذج التواصل.
- **ملفات تنسيق لكل صفحة**: `constant.css` و`footer.css` للهيكل المشترك، وملف لكل صفحة لما تبقى.
- **لقطات شاشة** لكل صفحة في `screen_shouts/`.

## التقنيات المستخدمة

| المجال | التقنيات |
| :--- | :--- |
| البنية | HTML5 |
| التنسيق | CSS3 |
| الأيقونات | Font Awesome 6 وRemix Icon |
| الاستضافة | GitHub Pages |

## لقطات الشاشة

| تسجيل الدخول | الرئيسية |
| :---: | :---: |
| ![تسجيل الدخول](screen_shouts/login.png) | ![الرئيسية](screen_shouts/home.png) |

| من نحن | التواصل |
| :---: | :---: |
| ![من نحن](screen_shouts/about.png) | ![التواصل](screen_shouts/contact.png) |

## التشغيل والإعداد

لا خطوة بناء ولا مكتبات. استنسخ المستودع:

```bash
git clone https://github.com/mohamedalnatsh/E-commerce-Website-Project.git
cd E-commerce-Website-Project
```

افتح `index.html` مباشرة، أو شغّل سيرفراً محلياً:

```bash
python -m http.server 8000
```

ثم افتح <http://localhost:8000>.

## ملاحظات

المتجر يبدأ من `index.html` (صفحة الدخول)، وصفحة التسوّق الأساسية هي `home.html`. لا يوجد JavaScript ولا خلفية بعد، فالسلة والمفضلة تخطيط فقط.

## هيكل المشروع

```text
E-commerce-Website-Project/
├── index.html          # تسجيل الدخول
├── sign_up.html
├── home.html           # عروض سريعة وتصنيفات ومنتجات
├── cart.html
├── wishlist.html
├── account.html
├── about.html
├── contact.html
├── css/                # constant وfooter وhome وabout وaccount وcontact وsign_up
├── images/             # صور المنتجات والبانرات
└── screen_shouts/      # لقطات شاشة الصفحات
```

## المؤلف

**محمد عبد النبي (النتشة)**، مطوّر واجهات أمامية وبرمجيات.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- الموقع الشخصي: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- البريد: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## الترخيص

المستودع لا يحتوي على ملف ترخيص. راجع المؤلف قبل إعادة استخدام الكود.
