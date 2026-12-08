import type { Order, OrderStage } from "./api";

const STAGE_BN: Record<OrderStage, string> = {
  received: "গৃহীত",
  cutting: "কাটিং",
  stitching: "সেলাই",
  finishing: "ফিনিশিং",
  trial: "ট্রায়াল",
  ready: "প্রস্তুত",
  delivered: "ডেলিভারি সম্পন্ন",
};

/** Normalize a Bangladeshi number to the international form wa.me expects (no +). */
export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return "880" + digits.slice(1);
  if (digits.length === 10) return "880" + digits; // 1XXXXXXXXX
  return digits;
}

/** Build a ready-to-send Bangla message for the customer, tailored to the order stage. */
export function buildMessage(order: Order, shopName: string, trackUrl: string): string {
  const balance = order.total - order.advance;
  const name = order.customer_name;

  if (order.stage === "ready") {
    return (
      `আসসালামু আলাইকুম ${name}।\n` +
      `আপনার "${order.garment_type}" অর্ডারটি (#${order.id}) প্রস্তুত! ✅\n` +
      `যেকোনো সময় সংগ্রহ করতে পারেন।\n` +
      (balance > 0 ? `বকেয়া: ৳${balance.toLocaleString()}\n` : "") +
      `\n— ${shopName}`
    );
  }

  if (order.stage === "delivered") {
    return (
      `ধন্যবাদ ${name}! 🙏\n` +
      `আপনার "${order.garment_type}" অর্ডারটি (#${order.id}) ডেলিভারি সম্পন্ন হয়েছে।\n` +
      `আবার আসবেন।\n\n— ${shopName}`
    );
  }

  return (
    `আসসালামু আলাইকুম ${name}।\n` +
    `আপনার "${order.garment_type}" অর্ডারটির (#${order.id}) বর্তমান অবস্থা: ${STAGE_BN[order.stage]}।\n` +
    `সর্বশেষ অবস্থা দেখুন: ${trackUrl}\n\n— ${shopName}`
  );
}

/** Build the wa.me deep link that opens WhatsApp with the message pre-filled. */
export function whatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizeBdPhone(phone)}?text=${encodeURIComponent(message)}`;
}
