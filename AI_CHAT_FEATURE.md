# AI ჩატის ფუნქციონალი

## რა დავამატეთ

"კარიერა" სამუშაოს ძიების პლატფორმაზე დავამატეთ AI ჩატბოტი, რომელიც ხელმისაწვდომია ყველა გვერდზე როგორც მცურავი ღილაკი ეკრანის ქვედა მარჯვენა კუთხეში.

---

## ტექნოლოგიური სტეკი

- **AI პროვაიდერი:** [Groq](https://groq.com) (უფასო)
- **მოდელი:** Llama 3.3 70B Versatile
- **Backend:** Express.js proxy endpoint (`POST /api/chat`)
- **Frontend:** Vanilla JavaScript widget (IIFE)

---

## შექმნილი ფაილები

| ფაილი | აღწერა |
|-------|--------|
| `backend/src/presentation/routes/chatRoutes.js` | Backend endpoint - იღებს მომხმარებლის შეტყობინებას, აგზავნის Groq API-ზე და აბრუნებს პასუხს |
| `js/chat.js` | Frontend widget - მცურავი ჩატის ღილაკი, შეტყობინებების პანელი, typing ანიმაცია |

## მოდიფიცირებული ფაილები

| ფაილი | ცვლილება |
|-------|---------|
| `backend/src/app.js` | დაემატა `/api/chat` route-ის რეგისტრაცია |
| `css/style.css` | დაემატა ჩატის widget-ის სტილები (~180 ხაზი) |
| `index.html` | დაემატა `<script src="js/chat.js">` |
| `jobs.html` | დაემატა `<script src="js/chat.js">` |
| `job-detail.html` | დაემატა `<script src="js/chat.js">` |
| `.env` | დაემატა `GROQ_API_KEY` |
| `.env.example` | დაემატა `GROQ_API_KEY` ნიმუში |

---

## არქიტექტურა

```
მომხმარებელი (ბრაუზერი)
    │
    │  POST /api/chat  { message, history }
    ▼
Express Backend (chatRoutes.js)
    │
    │  POST https://api.groq.com/openai/v1/chat/completions
    │  + system prompt (კარიერა საიტის კონტექსტი)
    ▼
Groq API (Llama 3.3 70B)
    │
    │  AI პასუხი
    ▼
მომხმარებელი ხედავს პასუხს ჩატში
```

---

## ფუნქციონალი

- მცურავი ჩატის ღილაკი ყველა გვერდზე
- გახსნა/დახურვა ანიმაციით
- შეტყობინებების ისტორიის შენახვა სესიის განმავლობაში
- Typing ინდიკატორი (ანიმაციური წერტილები)
- ქართულ ენაზე ინტერფეისი
- AI-ს აქვს "კარიერა" საიტის კონტექსტი (system prompt)
- შეცდომების მართვა (კავშირის პრობლემა, API შეცდომა)
- რესპონსიული დიზაინი (მობილურზეც მუშაობს)

---

## Groq უფასო ლიმიტები

| პარამეტრი | ლიმიტი |
|-----------|--------|
| მოთხოვნები/წუთში | 30 |
| მოთხოვნები/დღეში | 14,400 |
| ტოკენები/წუთში | 6,000 |
| ფასი | $0 |

---

## კონფიგურაცია

1. შექმენი Groq API გასაღები: https://console.groq.com/keys
2. ჩასვი `.env` ფაილში:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```
3. გაუშვი სერვერი: `npm run dev`
