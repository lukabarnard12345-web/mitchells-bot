const express = require("express");
const { twiml } = require("twilio");

const app = express();
app.use(express.urlencoded({ extended: false }));

// ─── Mitchell's Guest House FAQ data ────────────────────────────────────────

const faqs = [
  {
    keywords: ["check.?in", "check in", "arrive", "arrival", "earliest"],
    answer:
      "Check-in is from 2:00 PM. If you're arriving earlier, let us know and we'll do our best to accommodate you or store your luggage.",
  },
  {
    keywords: ["check.?out", "check out", "leave", "departure", "latest"],
    answer:
      "Check-out is at 10:00 AM. Late check-out until 12:00 PM can sometimes be arranged — just ask us the evening before.",
  },
  {
    keywords: ["breakfast", "food", "meal", "eat", "dining", "dinner", "lunch"],
    answer:
      "We serve a full cooked breakfast included in your stay, from 7:30 AM to 9:30 AM. For other meals, we're happy to recommend nearby restaurants.",
  },
  {
    keywords: ["wifi", "wi-fi", "internet", "connect"],
    answer:
      "Yes, free Wi-Fi is available throughout the guesthouse. We'll give you the password at check-in.",
  },
  {
    keywords: ["park", "parking", "car", "vehicle"],
    answer:
      "We have secure off-street parking available for guests at no extra charge.",
  },
  {
    keywords: ["pool", "swim", "swimming"],
    answer:
      "We have a private pool available for guest use from 8:00 AM to 8:00 PM.",
  },
  {
    keywords: ["pet", "dog", "cat", "animal"],
    answer:
      "We're sorry, we don't accommodate pets at Mitchell's Guest House.",
  },
  {
    keywords: ["price", "rate", "cost", "how much", "tariff", "charge"],
    answer:
      "Our rates vary by room type and season. Please WhatsApp or call us directly for a quote — we'll get you the best available rate.",
  },
  {
    keywords: ["room", "rooms", "available", "availability", "vacancy", "book", "booking", "reserv"],
    answer:
      "We'd love to host you! Please send us your preferred dates and number of guests and we'll confirm availability right away.",
  },
  {
    keywords: ["cancel", "cancellation", "refund"],
    answer:
      "Cancellations made more than 48 hours before arrival receive a full refund. Within 48 hours, one night's deposit is non-refundable. Please contact us directly to cancel.",
  },
  {
    keywords: ["address", "location", "where", "directions", "find you", "find us", "map"],
    answer:
      "We're located in the heart of the area — send us a message and we'll send you our exact address and a Google Maps pin.",
  },
  {
    keywords: ["contact", "phone", "call", "number", "email"],
    answer:
      "You're already chatting with us on WhatsApp — this is the fastest way to reach us. We're available 7 days a week.",
  },
  {
    keywords: ["payment", "pay", "card", "cash", "eft", "deposit"],
    answer:
      "We accept EFT and card payments. A 50% deposit is required to confirm your booking.",
  },
  {
    keywords: ["hello", "hi ", "hey", "good morning", "good afternoon", "good evening", "howzit"],
    answer:
      "Hi there! Welcome to Mitchell's Guest House. How can I help you today? You can ask about availability, rates, check-in times, breakfast, parking, and more.",
  },
];

const fallback =
  "Thanks for your message! I'm not sure I caught that — could you rephrase? You can ask about availability, rates, check-in/out times, breakfast, parking, Wi-Fi, or anything else about your stay. 😊";

// ─── Matching logic ──────────────────────────────────────────────────────────

function getReply(incomingMessage) {
  const msg = incomingMessage.toLowerCase();

  for (const faq of faqs) {
    const matched = faq.keywords.some((pattern) => {
      const regex = new RegExp(pattern, "i");
      return regex.test(msg);
    });
    if (matched) return faq.answer;
  }

  return fallback;
}

// ─── Twilio webhook endpoint ─────────────────────────────────────────────────

// Twilio sends a POST to this URL each time someone messages your WhatsApp number.
// The body includes `Body` (the text) and `From` (the sender's number).
// We respond with TwiML — Twilio's XML format — which tells Twilio what message to send back.
app.post("/webhook", (req, res) => {
  const incomingMessage = req.body.Body || "";
  const from = req.body.From || "unknown";

  console.log(`[${new Date().toISOString()}] Message from ${from}: ${incomingMessage}`);

  const reply = getReply(incomingMessage);

  console.log(`[${new Date().toISOString()}] Replying: ${reply}`);

  const response = new twiml.MessagingResponse();
  response.message(reply);

  res.type("text/xml");
  res.send(response.toString());
});

// ─── Health check ────────────────────────────────────────────────────────────

app.get("/", (req, res) => {
  res.send("Mitchell's Guest House bot is running.");
});

// ─── Start server ────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
