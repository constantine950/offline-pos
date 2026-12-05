export const BRAND = "Offline POS";

export const WHATSAPP_NUMBER = "";

export const whatsappUrl = WHATSAPP_NUMBER
  ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello, I'd like to see how ${BRAND} would work in my shop.`,
    )}`
  : null;
