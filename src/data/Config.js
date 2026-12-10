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

  // اللغة اللي الموقع يفتح بيها أول مرة: "ar" أو "en" / Language on first visit: "ar" or "en"
  defaultLanguage: "ar",

  // الشكل اللي الموقع يفتح بيه أول مرة: "dark" أو "light" أو "system" (حسب الموبايل) / Theme on first visit: "dark", "light" or "system"
  defaultTheme: "dark",

  // أقصى عدد من القطعة الواحدة في السلة / Max quantity of one item in the cart
  maxQuantity: 20,

  // أكواد القطع اللي تظهر في "مختارات ميرفا" في الصفحة الرئيسية (لحد 4)، بالترتيب ده. لو فاضية بتظهر أول القطع المتاحة
  // Product codes shown in "Mirva's picks" on the home page (up to 4), in this order. Empty = the first pieces in stock
  featured: [7, 5, 4, 3],

  // كود التحقق من Google Search Console: الجزء اللي جوه content="..." بس، من غير الوسم كله [PLACEHOLDER]
  // Google Search Console verification code: only the value inside content="...", not the whole tag [PLACEHOLDER]
  googleSiteVerification: "",
};

export default Config;
