// The WhatsApp order. Messages keep Western digits: they are what the owner copies and adds up.
import Config from "./data/Config.js";

const number = String(Config.whatsapp || "").replace(/\D/g, "");

export const whatsappHref = (text) => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export function orderMessage(lines) {
  const total = lines.reduce((sum, { piece, count }) => sum + piece.price * count, 0);
  const fee = Number(Config.deliveryFee) || 0;
  return [
    "أريد طلب:",
    ...lines.map(
      ({ piece, count }) => `• كود ${piece.code} | ${piece.name.ar} × ${count} = ${piece.price * count} جنيه`,
    ),
    fee ? `التوصيل: ${fee} جنيه` : "",
    fee ? `المجموع: ${total + fee} جنيه` : `المجموع: ${total} جنيه، من غير التوصيل`,
  ]
    .filter(Boolean)
    .join("\n");
}

export const askAbout = (piece) => `أريد أن أسأل عن: ${piece.name.ar} (كود ${piece.code})`;
export const GIFT_HELP = "أبحث عن هدية، وأحتاج مساعدة في الاختيار.";
