/**
 * Config.js
 * كل الحاجات اللي صاحبة البراند ممكن تغيرها بنفسها موجودة هنا بس.
 * Everything the owner may change lives in this one file.
 *
 * - سيبي القيمة فاضية "" لو لسه مش جاهزة، والموقع هيتصرف لوحده (الزرار يقول "مش متاح لسه" أو الأيقونة تختفي).
 *   Leave a value empty "" if it is not ready yet; the site handles it safely.
 * - الأسعار والمنتجات مش هنا: هي في فولدر products/ (افتحي README.md).
 *   Prices and products are NOT here: they live in the products/ folder.
 */

const Config = {
  // اسم البراند زي ما بيظهر في رسالة الواتساب / Brand name used in the WhatsApp message
  brandName: "Mirva Jewels",

  // رقم الواتساب بالصيغة الدولية، أرقام بس من غير + ولا مسافات / WhatsApp number, international format, digits only
  whatsapp: "201036318517",

  // رقم التليفون اللي بيظهر في صفحة التواصل / Phone number shown on the contact section
  phone: "+201036318517",

  // الإيميل / Email address
  email: "Mervatoraby52@gmail.com",

  // لينكات السوشيال، لو فاضي الأيقونة بتختفي / Social links; an empty link hides its icon
  social: {
    // انستجرام / Instagram
    instagram: "https://instagram.com/mirva_jewels",
    // تيك توك / TikTok
    tiktok: "https://tiktok.com/@mirvajewels",
    // فيسبوك / Facebook
    facebook: "https://facebook.com/share/1FaHzqRoyg/",
  },

  // اسم حساب إنستاباي، بيتبعت على الواتساب بعد تأكيد الطلب [PLACEHOLDER] / InstaPay handle, sent on WhatsApp after confirmation [PLACEHOLDER]
  instapayHandle: "",

  // مصاريف الشحن بالجنيه، سيبيها فاضية لو بتتحدد حسب المحافظة على الواتساب [PLACEHOLDER] / Delivery fee in EGP; empty = agreed per governorate on WhatsApp [PLACEHOLDER]
  deliveryFee: "",

  // أقصى عدد من القطعة الواحدة في السلة / Max quantity of one item in the cart
  maxQuantity: 20,

  // القطع اللي في الصفحة الرئيسية، بأكواد المنتجات. لو قطعة منهم "متاح: لا" بتختفي لوحدها
  // Pieces on the home page, by product code. A sold-out piece drops out by itself
  home: {
    // أول قطعة في الموقع، السلسلة بتعدي من جواها / The first piece, with the chain running through it
    hero: 1,
    // التلات قطع الكبيرة بعد أول قطعة / The three large pieces after the first one
    featured: [5, 7, 9],
    // قطعة قسم "الدار" / The piece in the story section
    house: 12,
    // قطع صفحة "الدار" / The pieces on the story page
    about: [4, 10, 1],
    // قسم "للمساء" / The evening section
    evening: [3, 10, 4, 11, 6],
  },

  // ميزانيات الهدايا بالجنيه / Gift budgets in EGP
  giftBudgets: [200, 400, 900],

  // كود التحقق من Google Search Console: الجزء اللي جوه content="..." بس، من غير الوسم كله [PLACEHOLDER]
  // Google Search Console verification code: only the value inside content="...", not the whole tag [PLACEHOLDER]
  googleSiteVerification: "",
};

export default Config;
