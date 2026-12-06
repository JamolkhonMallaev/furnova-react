export interface FaqItem {
  category:
    | "Orders & Payments"
    | "Shipping & Delivery"
    | "Products & Customization"
    | "Returns & Cancellations"
    | "Account & Security";
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES = [
  "All",
  "Orders & Payments",
  "Shipping & Delivery",
  "Products & Customization",
  "Returns & Cancellations",
  "Account & Security",
] as const;

export const faq: FaqItem[] = [
  {
    category: "Orders & Payments",
    question: "How do I place a furniture order?",
    answer:
      "Select your desired pieces and finishes, add them to your basket, and complete checkout from your account.",
  },
  {
    category: "Orders & Payments",
    question: "What payment methods are accepted?",
    answer:
      "We accept major credit cards, debit cards, and verified showroom invoice transfers once your order moves from Paused to Process.",
  },
  {
    category: "Orders & Payments",
    question: "Can I modify an existing order?",
    answer:
      "Orders in the Paused stage can be cancelled or re-configured directly from your Orders page before workshop production begins.",
  },
  {
    category: "Shipping & Delivery",
    question: "How long does white-glove delivery take?",
    answer:
      "In-stock showroom items ship within 3–5 business days. Custom upholstery orders take 2–3 weeks with full in-room assembly.",
  },
  {
    category: "Shipping & Delivery",
    question: "Do you provide furniture assembly?",
    answer:
      "Yes. White-glove delivery includes room-of-choice placement, full assembly, and packaging removal.",
  },
  {
    category: "Shipping & Delivery",
    question: "Can I track my order?",
    answer:
      "You can monitor real-time order progress across Paused, Process, and Delivered stages from the My Orders page.",
  },
  {
    category: "Products & Customization",
    question: "Can I request fabric and wood finish swatches?",
    answer:
      "Yes, contact our showroom concierge via the Contact tab to receive complimentary bouclé, linen, and walnut sample kits.",
  },
  {
    category: "Products & Customization",
    question: "How can I check product dimensions and scale?",
    answer:
      "Each product specification page lists scale badges, collection details, and architectural dimensions.",
  },
  {
    category: "Products & Customization",
    question: "Do FURNOVA pieces include a structural warranty?",
    answer:
      "Every solid hardwood frame and steel base is backed by a 10-year architectural craftsmanship warranty.",
  },
  {
    category: "Returns & Cancellations",
    question: "How can I cancel or modify a paused order?",
    answer:
      "You can cancel any unshipped order directly from the Paused Orders tab on your Orders page.",
  },
  {
    category: "Returns & Cancellations",
    question: "What should I do if my furniture arrives damaged?",
    answer:
      "Note any transit damage with our delivery team upon arrival and submit your Order ID through the Contact tab within 48 hours for priority replacement.",
  },
  {
    category: "Account & Security",
    question: "How can I update my account information?",
    answer:
      "Navigate to My Account from the top profile menu to update your name, phone number, delivery address, or profile portrait.",
  },
  {
    category: "Account & Security",
    question: "Are my payment and account details secure?",
    answer:
      "Yes. All sessions and personal records are encrypted and protected under FURNOVA privacy standards.",
  },
];
