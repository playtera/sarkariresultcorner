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

1. **YAML Frontmatter:**
   ```yaml
   ---
   title: "[Recruitment Name] 2026: Apply Online for [X] Posts"
   date: "YYYY-MM-DD"
   description: "[Meta description for Google 150-160 chars]"
   keywords: "Keyword 1, Keyword 2, Sarkari Result"
   slug: "[slug-name-2026]"
   category: "job" # or "result", "admit-card", "answer-key"
   ---
   ```
2. **Title (H1) + Intro:** 2-3 lines clean intro summary.
3. **📑 Quick Navigation:** Jump links with anchors matching all sections below.
4. **🔄 Status Tracker:** 1-2 line intro + Table with 🟢 Released, 🟢 Active, 🟡 Pending emojis.
5. **✅❌ Eligibility Checker:** Paragraph pehle + Qualification & Age Criteria Table (✅ / ❌).
6. **📋 Documents Required Checklist:** Para + Bullet points specifying document names, photo/signature size (e.g., 20KB-50KB), marksheet, and caste certificate format.
7. **🛠️ Job Profile & Duty Hours:** Para + Roles, daily responsibilities, working hours (e.g., 4-5 hours daily for GDS BPM/ABPM), and posting details.
8. **🏆 Competition Meter:** Paragraph pehle + Metrics Table (Estimated Applicants, Target Score/Percentage).
9. **💰 Salary Breakdown:** Paragraph pehle + In-hand/Pay Scale Table with DA, HRA breakdown.
10. **📊 Previous Year Cutoff Marks:** Intro + Category-wise Cutoff Table (Unknown = "जल्द अपडेट होगा ⚠️").
11. **🎯 Preparation Tips:** Paragraph pehle + Bullet points (`*`).
12. **📝 Process / Form कैसे भरें:** Paragraph pehle + Numbered steps (`1. 2. 3.`).
13. **🧠 Skill Test — Exam Practice:**
    ```mdx
    <InteractiveQuiz 
      title="[Exam Name] Mock Practice 2026"
      subtitle="General Awareness & Subject Questions — Live Test"
    />
    ```
14. **❓ FAQ:** 6 complete Question & Answer pairs.
15. **🔗 Important Links:** Table with Apply Online, Notification PDF, Official Portal links.
16. **💡 Pro Tip:** 1-2 line concluding advice.

*Har major section ke end mein `[⬆️ Back to top](#)` link add karein.*

---

## 3. Strict Prohibitions
- TL;DR box NAHI daalna (kyunki title ke niche already summary hoti hai).
- Mobile App download links NAHI daalna.
- Standalone Duplicate Dates table NAHI daalna.
- Total word count 1,200 - 1,500 words se kam NAHI hona chahiye (AdSense Grade-A standard).
