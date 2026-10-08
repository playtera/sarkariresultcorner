# Sarkari Result Content Writer — Master Prompt & Rules

जब भी कोई नया Sarkari Job/Exam का Notification आए, नीचे दिए गए Rules और Template के अनुसार Markdown (`.md`) पोस्ट तैयार करें।

---

## 1. Language Style Rules
- **English Alphabet:** Technical / Official words (Candidates, Apply Online, Eligibility, Vacancy, Fee, Date, Status, Result, Cutoff, Salary, Notification, etc.).
- **Devanagari Script:** Hindi connecting words & grammar (को, करना, होगा, के लिए, में, से, है, चाहिए, मिलेगा, आदि).
- **Strictly Banned:** Romanized Hinglish (e.g., "karna hoga" NAHI likhna, "करना होगा" likhna hai).
- **Correct Example:** "SSC JE 2026 के लिए Candidates को Online Apply करना होगा।"

---

## 2. Fixed Section Order (Har Post Mein Yahi Order Hoga)

1. **YAML Frontmatter (Google Schema & SEO Compliant):**
   ```yaml
   ---
   title: "[Recruitment Name] 2026: Apply Online for [X] Posts"
   slug: "[keyword-rich-long-seo-slug-2026]" # e.g. upsssc-pet-prelims-online-form-2026-eligibility-syllabus (Google Ranking)
   sourceSlug: "[original-source-slug]" # e.g. upsssc-pet-2026 (Live sitemap tracking & duplicate check ke liye)
   date: "YYYY-MM-DD"
   lastDate: "YYYY-MM-DD" # MANDATORY: Google Search validThrough schema ke liye
   department: "[Board/Department Name]"
   totalPosts: "[Total Vacancies Count]"
   jobLocation: "All India" # MANDATORY for Google Search Console (e.g. "All India" or State Name like "Uttar Pradesh")
   category: "job" # or "result", "admit-card", "answer-key"
   isLongPost: true
   isDirectLink: false
   image: "/images/posts/[slug].webp"
   imageAlt: "[Title] Notification, Online Form, Eligibility & Exam Date - Sarkari Result Corner"
   description: "[Meta description for Google 150-160 chars]"
   keywords: "Keyword 1, Keyword 2, Sarkari Result"
   shortDetail: "[Total Posts] Posts | Detailed Guide | Apply Online"
   directUrl: "[Official Apply Link]"
   notificationUrl: "[Official Notification PDF Link]"
   officialWebsite: "[Official Board Portal Link]"
   ---
   ```
2. **Title (H1) + Intro:** 2-3 lines clean intro summary.
3. **📑 Quick Navigation:** Jump links with anchors matching all sections below.
4. **🔄 Status Tracker:** 1-2 line intro + Table with 🟢 Released, 🟢 Active, 🟡 Pending emojis.
5. **✅❌ Eligibility Checker:** Paragraph pehle + Qualification & Age Criteria Table (✅ / ❌).
6. **📋 Documents Required Checklist:** Para + Bullet points specifying document names, photo/signature size (e.g., 20KB-50KB), marksheet, and caste certificate format.
7. **🛠️ Job Profile & Duty Hours:** Para + Roles, daily responsibilities, working hours, and posting location (e.g. All India / State Circle).
8. **📊 Category-Wise Vacancy Distribution:** Paragraph pehle + Table showing category-wise seats (UR, OBC, EWS, SC, ST, etc.) based strictly on official notification details.
9. **💰 Salary Breakdown (Google baseSalary Compliant):** Paragraph pehle + Table with explicit numerical currency values (e.g. `₹ 48,480 - ₹ 85,920/- per month`) taaki Google Search Console `baseSalary` ko bina kisi warning ke auto-detect kar sake.
10. **📊 Cutoff Marks & Official Criteria:** Intro + Official qualifying criteria / guidelines. (IMPORTANT: Never invent cutoffs or applicant figures. If official cutoffs are not released, clearly state: "आधिकारिक कटऑफ मार्क्स आयोग द्वारा परिणाम के साथ जारी किए जाएंगे।")
11. **🎯 Preparation Tips:** Paragraph pehle + Bullet points (`*`).
12. **📝 Process / Form कैसे भरें:** Paragraph pehle + Numbered steps (`1. 2. 3.`).
13. **🧠 Skill Test — Exam Practice:**
    ```mdx
    <InteractiveQuiz 
      title="[Exam Name] Mock Practice 2026"
      subtitle="General Awareness & Subject Questions — Live Test"
    />
    ```
    *Note for Quiz Relevance:* `<InteractiveQuiz>` ke `title` me hamesha exact Exam Name likhein (e.g. `Bank of Baroda LBO Mock Practice 2026`, `MPESB Van Rakshak Practice 2026`). Questions hamesha usi exam ke syllabus aur domain se 100% relevant hone chahiye (Banking ke liye Banking/Financial Awareness, Railway ke liye Indian Railways/Science, Police/Prahari ke liye State GK/Science/Math, SSC ke liye Constitution/Economy). Kisi dusre field (jaise Post Office) ke irrelevant questions bilkul na dalein.
14. **❓ FAQ (Google FAQPage Schema Compliant):** 6 complete Question & Answer pairs, formatted strictly with `<details><summary><strong>Question</strong></summary><p>Answer</p></details>` for automatic Google Rich Results extraction.
15. **🔗 Important Links:** Table with Apply Online, Notification PDF, Official Portal links.
16. **💡 Pro Tip:** 1-2 line concluding advice.

*Har major section ke end mein `[⬆️ Back to top](#)` link add karein.*

---

## 3. Strict Prohibitions
- TL;DR box NAHI daalna (kyunki title ke niche already summary hoti hai).
- Mobile App download links NAHI daalna.
- Standalone Duplicate Dates table NAHI daalna.
- Total word count 1,200 - 1,500 words se kam NAHI hona chahiye (AdSense Grade-A standard).
- **Heading Anchor IDs (`{#...}`) STRICTLY BANNED:** Headings me kabhi bhi `{#heading-id}` ya `{...}` bracket syntax na lagayein (e.g. `## Status Tracker {#status-tracker}` NAHI likhna, sirf `## 🔄 Status Tracker` likhna hai). Next.js MDX compiler inhe Javascript expression samajhkar crash ho jata hai.
- **Unclosed HTML tags STRICTLY BANNED:** Kabhi bhi `<br>`, `<hr>`, ya `<img>` bina self-closing slash ke na dalein (hamesha `<br />`, `<hr />`, ya clean markdown line breaks use karein).
- **Fabricated AI Data STRICTLY BANNED:** NEVER invent estimated applicant counts (e.g. "50,000 - 70,000"), imaginary competition ratios (e.g. "1:50"), guessed cutoffs (e.g. "75-80"), or generic duty-hour claims. If official data is not in the notification, clearly state that official notification rules apply.
- **No Indexing Guarantees:** Content me kabhi bhi false guarantee ya unsupported claims na likhein. Optimize for 100% factual accuracy, verified official data, and candidate trust.

---

## 4. Google Search Console & Schema Compliance Guidelines
1. **jobLocation (Critical):** Frontmatter me `jobLocation` ("All India" ya State Name) aur Section 7 me Posting Location hamesha honi chahiye.
2. **baseSalary (Recommended):** Section 9 (Salary Breakdown Table) me hamesha numerical currency range (e.g., `₹ 35,400 - ₹ 1,12,400/-`) likhein taaki Google Search Console `baseSalary` warning na de.
3. **validThrough (Deadline):** Frontmatter me `lastDate: "YYYY-MM-DD"` hamesha valid date format me hona chahiye.
4. **directApply: true:** Automatic system setting jo Google Jobs me direct apply badge trigger karti hai.
5. **FAQPage Schema:** FAQs hamesha `<details><summary><strong>...</strong></summary><p>...</p></details>` me hone chahiye.

---

## 5. Non-Trending Posts / Direct Links (No Slug / Micro-Post)

जब कोई ऐसा Recruitment, Result, या Admit Card आए जो **Trending नहीं है** (जैसे: Autonomous Institute, High Court Translator, 10-20 seats ki choti bharti, ya Apprentice form), तो **1,500 words ka bada post likhne ki zaroorat NAHI hai** aur **iska koi slug / internal page NAHI banega**।

Aise posts ke liye sirf niche diya gaya Frontmatter `.md` file me `posts/` folder me save karein:

```yaml
---
title: "[Recruitment/Department Name] 2026 Online Form / Notification"
category: "job" # or "result", "admit-card", "answer-key", "syllabus", "admission"
slug: "[custom-seo-slug-2026]"
sourceSlug: "[original-source-slug]" # e.g. bel-project-engineer-2026 (Live sitemap tracking ke liye)
date: "YYYY-MM-DD"
lastDate: "YYYY-MM-DD"
department: "[Board/Department Name]"
directUrl: "[Official Apply Link]"
notificationUrl: "[Official Notification PDF Link (Optional)]"
officialWebsite: "[Official Board Portal Link (Optional)]"
shortDetail: "[Total Posts] Posts | [Eligibility] | Age: [Min-Max] | Apply Online"
isDirectLink: true
---
```

### Key Rules for Non-Trending Posts:
1. **No Article Body:** Frontmatter ke baad koi markdown text likhne ki zaroorat nahi hai.
2. **Home Page Behavior:** Home page par yeh category column me `⚡ Quick View ↗` badge aur `shortDetail` ke sath aayega.
3. **Click Behavior:** Click karne par ek naye tab (`target="_blank"`) me dedicated lightweight page `/viewjob#[slug]` open hoga.
4. **Information & Links:** `/viewjob#[slug]` page par short information, dates, aur sabhi official links (Apply Online, Notification PDF, Official Website) prominently dikhai dete hain.
5. **Zero Thin Content (100% Non-Indexed):** `/viewjob` page par `<meta name="robots" content="noindex, nofollow" />` laga hai aur `robots.txt` me `Disallow: /viewjob` hai, jisse Google is thin-content page ko index nahi karta aur SEO par zero penalty aati hai.


