import { brand } from "@/config/brand";

export const faqs = [
  {
    q: "When is the same-day cutoff?",
    a: `Order before ${brand.sameDayCutoffLabel} for same-day delivery in our same-day suburbs. After that, we deliver the next day. The clock is Perth time, even if you are ordering from somewhere else.`,
  },
  {
    q: "Where do you deliver?",
    a: `We deliver across ${brand.deliveryArea}, ${brand.deliveryRegion}. The delivery page lists the sample suburbs and fees. If your suburb is not listed, call the studio and we will tell you straight.`,
  },
  {
    q: "Do prices include GST?",
    a: "Yes. Every price on the site, including delivery and add-ons, is in Australian dollars and includes GST.",
  },
  {
    q: "What if a flower is not at its best?",
    a: "We substitute a stem of similar colour and value and mention it on the card. If the bunch arrives tired, tell us the same day and we will replace it.",
  },
  {
    q: "Can I leave a card message?",
    a: "Yes. There is a box on the product and at checkout. We copy it onto a gift tag. A printed greeting card is an optional add-on.",
  },
  {
    q: "What if nobody is home?",
    a: "Add a delivery note if we may leave the flowers somewhere shaded. Otherwise we will call the recipient. Flowers left in the sun will not be replaced.",
  },
  {
    q: "Can I cancel?",
    a: "Call or email us before the bunch is packed on the morning of delivery and we will cancel. After it has left the studio, we cannot take it back.",
  },
  {
    q: "Are you open on Christmas Day?",
    a: "No. The studio is closed on 25 December. Orders for the 24th need to be in before the cutoff.",
  },
  {
    q: "How do payments work?",
    a: "When Stripe test keys are set, checkout uses Stripe Checkout and we never see your card number. With no keys set, the shop confirms the order in demo mode and does not take a payment.",
  },
];

export const terms = [
  {
    heading: "Who we are",
    body: `${brand.name} is a flower studio run by ${brand.owner} in ${brand.suburb}, ${brand.state}. These terms cover orders placed on this website.`,
  },
  {
    heading: "The contract",
    body: "A contract starts when we confirm your order by email or on the confirmation page. Please check the recipient, the date and the card message. Tell us straight away if something is wrong.",
  },
  {
    heading: "Prices and GST",
    body: "Prices are in Australian dollars and include GST. Delivery is extra and depends on the suburb. A promo code applies to flowers, plants, hampers and add-ons, not to delivery, and only while it is active.",
  },
  {
    heading: "Delivery",
    body: `We deliver across ${brand.deliveryArea}. Same-day delivery is offered in listed suburbs when you order before ${brand.sameDayCutoffLabel}. We do not deliver on Christmas Day. You are responsible for giving us a complete address and a phone number that will be answered.`,
  },
  {
    heading: "Substitutions",
    body: "Flowers are seasonal. If a stem is not good enough on the morning of delivery, we substitute something of similar colour and value. The photograph shows the style of the arrangement.",
  },
  {
    heading: "Freshness",
    body: "If flowers arrive wilted or damaged, contact us the same day with a photo and we will replace them or refund the flower portion. This does not limit your rights under the Australian Consumer Law.",
  },
  {
    heading: "Cancellations",
    body: "You can cancel before the order is packed. After dispatch, perishable flowers cannot be returned for change of mind. Faulty goods are handled under the Australian Consumer Law.",
  },
  {
    heading: "Card messages",
    body: "We may refuse a message that is abusive, illegal, or that we would not want to hand to someone at the door. We will still try to deliver the flowers.",
  },
  {
    heading: "Liability",
    body: "Nothing in these terms excludes rights you have under the Australian Consumer Law. To the extent the law allows, we are not liable for loss caused by an incorrect address or by flowers left in the sun at your request.",
  },
];

export const privacy = [
  {
    heading: "What we collect",
    body: "When you order, we collect your name, email and phone, the recipient’s name, phone and address, the delivery date, and the card message. The contact form collects whatever you type into it.",
  },
  {
    heading: "Why",
    body: "We use those details to deliver the order, send the confirmation, and answer questions. We do not sell mailing lists.",
  },
  {
    heading: "Payment",
    body: "Card payments are processed by Stripe. We do not store card numbers. Stripe handles that information under its own privacy policy.",
  },
  {
    heading: "How long we keep it",
    body: "We keep order records so we can deliver, handle complaints, and meet tax record-keeping. Contact messages are kept so we can reply.",
  },
  {
    heading: "Cookies",
    body: "The shop stores your cart in a cookie on this site. The admin studio uses a separate sign-in cookie. We do not use advertising cookies.",
  },
  {
    heading: "Access",
    body: `Email ${brand.email} if you want a copy of the details we hold, or if you want a correction. We will ask enough to make sure we are talking to the right person.`,
  },
];
