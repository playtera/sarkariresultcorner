'use client';

import React, { useState } from 'react';

export default function InteractiveQuiz({ 
  title = "Skill Test — Practice Mock Questions", 
  subtitle = "Attempt all 5 questions below and click 'Submit Test' to check your final score and detailed explanations!",
  badge = "🧠 LIVE PRACTICE TEST",
  questions = [] 
}) {
  // Banking & Financial Awareness Question Bank (for BOB, Bank PO, Clerk, LBO, IBPS, SBI, RBI)
  const bankingQuestions = [
    {
      id: 1,
      sub: "🏦 Bank of Baroda History",
      q: "Bank of Baroda (BOB) की स्थापना 20 July 1908 को किस ऐतिहासिक व्यक्तित्व द्वारा की गई थी?",
      opts: ["Maharaja Sayajirao Gaekwad III", "Maharaja Ranjit Singh", "Ghanshyam Das Birla", "Jamshedji Tata"],
      correct: 0,
      exp: "Bank of Baroda की स्थापना 20 July 1908 को Baroda रियासत के महाराजा Sayajirao Gaekwad III द्वारा की गई थी। 19 July 1969 को भारत सरकार द्वारा इसका राष्ट्रीयकरण किया गया था।"
    },
    {
      id: 2,
      sub: "📊 Banking Regulation & NPA",
      q: "Banking नियमों के अनुसार, किसी ऋण (Loan) को कितने दिनों तक किस्त का भुगतान न होने पर 'NPA' (Non-Performing Asset) घोषित किया जाता है?",
      opts: ["30 दिन", "60 दिन", "90 दिन", "180 दिन"],
      correct: 2,
      exp: "RBI के प्रूडेंशियल नियमों के अनुसार, यदि किसी ऋण खाते में ब्याज या मूलधन की किस्त 90 दिनों से अधिक समय तक अतिदेय (Overdue) रहती है, तो उसे Non-Performing Asset (NPA) के रूप में वर्गीकृत किया जाता है।"
    },
    {
      id: 3,
      sub: "🏛️ RBI & Monetary Policy",
      q: "भारत में वाणिज्यिक बैंकों के लिए Repo Rate और Reverse Repo Rate का निर्धारण किसके द्वारा किया जाता है?",
      opts: ["Ministry of Finance", "Monetary Policy Committee (RBI MPC)", "Securities and Exchange Board of India (SEBI)", "State Bank of India (SBI)"],
      correct: 1,
      exp: "देश में मुद्रास्फीति (Inflation) नियंत्रण और लिक्विडिटी प्रबंधन के लिए ब्याज दरों (Repo Rate) का निर्धारण Reserve Bank of India की 6-सदस्यीय Monetary Policy Committee (MPC) द्वारा किया जाता है।"
    },
    {
      id: 4,
      sub: "💳 Payment Systems & Settlements",
      q: "RTGS (Real Time Gross Settlement) प्रणाली के माध्यम से न्यूनतम (Minimum) फंड ट्रांसफर राशि कितनी निर्धारित है?",
      opts: ["₹ 50,000/-", "₹ 1,00,000/-", "₹ 2,00,000/-", "कोई न्यूनतम सीमा नहीं"],
      correct: 2,
      exp: "RTGS बड़े मूल्य के लेन-देन के लिए 24x7 उपलब्ध प्रणाली है जिसमें न्यूनतम सीमा ₹ 2,00,000/- (दो लाख रुपये) है, जबकि NEFT और UPI में कोई न्यूनतम सीमा नहीं होती है।"
    },
    {
      id: 5,
      sub: "📜 Priority Sector Lending (PSL)",
      q: "RBI के नियमों के अनुसार सभी Domestic Commercial Banks को अपने कुल ऋण (ANBC) का कितना प्रतिशत Priority Sector Lending (PSL) में देना अनिवार्य है?",
      opts: ["25%", "32%", "40%", "50%"],
      correct: 2,
      exp: "भारतीय वाणिज्यिक बैंकों के लिए Adjusted Net Bank Credit (ANBC) का न्यूनतम 40% प्राथमिकता प्राप्त क्षेत्रों जैसे कृषि, सूक्ष्म एवं मध्यम उद्योग (MSME), शिक्षा, और किफायती आवास हेतु ऋण देना अनिवार्य होता है।"
    }
  ];

  // Railway Exam Question Bank
  const railwayQuestions = [
    {
      id: 1,
      sub: "🚆 Indian Railways History",
      q: "भारत में पहली यात्री रेलगाड़ी (Passenger Train) 1853 में किन दो स्टेशनों के मध्य चलाई गई थी?",
      opts: ["Mumbai (Bori Bunder) से Thane", "Howrah से Hooghly", "Chennai से Arakkonam", "Delhi से Meerut"],
      correct: 0,
      exp: "भारत की पहली यात्री ट्रेन 16 April 1853 को Bori Bunder (Mumbai) से Thane के बीच 34 किलोमीटर की दूरी के लिए चलाई गई थी।"
    },
    {
      id: 2,
      sub: "⚡ Modern Railways",
      q: "भारत की पहली स्वदेशी सेमी-हाई स्पीड ट्रेन 'वंदे भारत एक्सप्रेस' का निर्माण किस रेल कोच फैक्ट्री में किया गया था?",
      opts: ["Integral Coach Factory (ICF), Chennai", "Rail Coach Factory, Kapurthala", "Modern Coach Factory, Raebareli", "Chittaranjan Locomotive Works"],
      correct: 0,
      exp: "वंदे भारत एक्सप्रेस (ट्रेन 18) का निर्माण Integral Coach Factory (ICF), Chennai द्वारा मेक इन इंडिया पहल के तहत किया गया था।"
    },
    {
      id: 3,
      sub: "🔢 Speed & Time Math",
      q: "यदि 180 मीटर लंबी एक ट्रेन 54 किमी/घंटा की गति से चल रही है, तो वह एक खंभे को कितने सेकंड में पार करेगी?",
      opts: ["10 सेकंड", "12 सेकंड", "15 सेकंड", "18 सेकंड"],
      correct: 1,
      exp: "Speed = 54 × (5/18) = 15 m/s. Time = Distance / Speed = 180 / 15 = 12 सेकंड।"
    },
    {
      id: 4,
      sub: "🗺️ Railway Geography",
      q: "भारतीय रेलवे का सबसे लंबा रेलवे प्लेटफॉर्म किस स्टेशन पर स्थित है?",
      opts: ["Gorakhpur Junction", "Hubballi Junction (Shree Siddharoodha)", "Kollam Junction", "Kharagpur Junction"],
      correct: 1,
      exp: "कर्नाटक का Hubballi Junction (1,507 मीटर लंबा) वर्तमान में विश्व और भारत का सबसे लंबा रेलवे प्लेटफॉर्म है।"
    },
    {
      id: 5,
      sub: "⚙️ General Science",
      q: "रेल की पटरियों के जोड़ पर थोड़ी खाली जगह (Gap) क्यों छोड़ी जाती है?",
      opts: ["ध्वनि प्रदूषण कम करने के लिए", "गर्मियों में धातु के उष्मीय प्रसार (Thermal Expansion) के लिए", "ट्रेन की गति बढ़ाने के लिए", "घर्षण घटाने के लिए"],
      correct: 1,
      exp: "तापमान बढ़ने पर लोहे में उष्मीय प्रसार (Expansion) होता है; गैप न छोड़ने पर पटरियां टेढ़ी (buckle) हो सकती हैं।"
    }
  ];

  // SSC & General Competition Question Bank
  const generalGovtQuestions = [
    {
      id: 1,
      sub: "📜 Indian Constitution",
      q: "भारतीय संविधान का कौन सा अनुच्छेद 'विधि के समक्ष समानता' (Equality before Law) का मौलिक अधिकार प्रदान करता है?",
      opts: ["Article 14", "Article 19", "Article 21", "Article 32"],
      correct: 0,
      exp: "भारतीय संविधान का Article 14 भारत के सभी नागरिकों को विधि के समक्ष समानता और विधियों के समान संरक्षण की गारंटी देता है।"
    },
    {
      id: 2,
      sub: "🌍 Geography",
      q: "भारत की मुख्य भूमि की तटरेखा (Coastline) की कुल लंबाई लगभग कितनी है?",
      opts: ["5,422.6 km", "6,100 km", "7,516.6 km", "8,200 km"],
      correct: 1,
      exp: "भारत की मुख्य भूमि की तटरेखा 6,100 km है, जबकि द्वीपों (अंडमान व लक्षद्वीप) को मिलाकर कुल तटरेखा 7,516.6 km है।"
    },
    {
      id: 3,
      sub: "💡 Indian Economy",
      q: "भारत में वस्तु एवं सेवा कर (GST) आधिकारिक रूप से किस तिथि को लागू हुआ था?",
      opts: ["1 January 2017", "1 April 2017", "1 July 2017", "8 November 2016"],
      correct: 2,
      exp: "भारत में 'एक देश, एक कर' की अवधारणा के साथ 1 July 2017 को 101वें संविधान संशोधन द्वारा GST लागू किया गया था।"
    },
    {
      id: 4,
      sub: "🔢 Basic Mathematics",
      q: "यदि किसी वस्तु को ₹ 450 में बेचने पर 10% की हानि होती है, तो उसका क्रय मूल्य (Cost Price) क्या होगा?",
      opts: ["₹ 490/-", "₹ 500/-", "₹ 520/-", "₹ 550/-"],
      correct: 1,
      exp: "Cost Price = Selling Price / (1 - Loss%) = 450 / 0.9 = ₹ 500/-."
    },
    {
      id: 5,
      sub: "🏛️ Modern Indian History",
      q: "1942 में महात्मा गांधी द्वारा ऐतिहासिक 'भारत छोड़ो आंदोलन' (Quit India Movement) का आह्वान किस मैदान से किया गया था?",
      opts: ["Sabarmati Ashram, Ahmedabad", "Gowalia Tank Maidan (August Kranti), Mumbai", "Ram Mandir Grounds, Ayodhya", "Red Fort, Delhi"],
      correct: 1,
      exp: "8 August 1942 को बॉम्बे के Gowalia Tank Maidan (अब अगस्त क्रांति मैदान) से गांधीजी ने 'करो या मरो' (Do or Die) के नारे के साथ आंदोलन शुरू किया था।"
    }
  ];

  // Defense, Armed Forces & Medical Question Bank (Army, Navy, Air Force, Dental Corps, AFMS, NDA, CDS)
  const defenseQuestions = [
    {
      id: 1,
      sub: "🎖️ Armed Forces & Defense",
      q: "भारतीय सेना (Indian Army) का सर्वोच्च कमांडर (Supreme Commander) कौन होता है?",
      opts: ["भारत के राष्ट्रपति (President of India)", "प्रधानमंत्री (Prime Minister)", "चीफ ऑफ डिफेंस स्टाफ (CDS)", "रक्षा मंत्री (Defense Minister)"],
      correct: 0,
      exp: "भारतीय संविधान के अनुच्छेद 53(2) के तहत भारत के राष्ट्रपति तीनों सशस्त्र सेनाओं (थल सेना, नौसेना, वायु सेना) के सर्वोच्च कमांडर होते हैं।"
    },
    {
      id: 2,
      sub: "🦷 Dental & Medical Science",
      q: "मानव शरीर में सबसे कठोर ऊतक (Hardest Substance/Tissue) कौन सा होता है?",
      opts: ["हड्डी (Bone)", "इनेमल (Tooth Enamel)", "डेंटिन (Dentin)", "कार्टिलेज (Cartilage)"],
      correct: 1,
      exp: "दांतों की बाहरी परत 'इनेमल' (Enamel) मानव शरीर का सबसे कठोर पदार्थ है, जिसमें 96% खनिज (मुख्यतः हाइड्रोक्सीएपटाइट) होता है।"
    },
    {
      id: 3,
      sub: "🛡️ Defense History & Honors",
      q: "भारत का सर्वोच्च सैन्य वीरता पुरस्कार (Highest Military Gallantry Award) कौन सा है?",
      opts: ["महावीर चक्र", "परमवीर चक्र", "कीर्ति चक्र", "शौर्य चक्र"],
      correct: 1,
      exp: "परमवीर चक्र (PVC) युद्धकाल में असाधारण वीरता और बलिदान के लिए दिया जाने वाला भारत का सर्वोच्च सैन्य सम्मान है।"
    },
    {
      id: 4,
      sub: "🧬 Human Anatomy & Physiology",
      q: "वयस्क मानव में स्थायी दांतों (Permanent Teeth) की कुल संख्या कितनी होती है?",
      opts: ["28", "30", "32", "34"],
      correct: 2,
      exp: "एक वयस्क मानव के मुख में कुल 32 स्थायी दांत होते हैं: 8 इनसाइज़र, 4 कैनाइन, 8 प्रीमोलर और 12 मोलर (विजडम टीथ सहित)।"
    },
    {
      id: 5,
      sub: "🇮🇳 National Security & AFMS",
      q: "सशस्त्र बल चिकित्सा सेवा (Armed Forces Medical Services - AFMS) का मुख्य ध्येय वाक्य क्या है?",
      opts: ["सर्वदा विजयी", "सर्वे सन्तु निरामयाः (सब निरोगी हों)", "शं नो वरुणः", "नभः स्पृशं दीप्तम्"],
      correct: 1,
      exp: "AFMS का मूल उद्देश्य सशस्त्र सेनाओं के कार्मिकों और उनके परिजनों को समर्पित स्वास्थ्य सेवा प्रदान करना है जिसका आदर्श 'सर्वे सन्तु निरामयाः' है।"
    }
  ];

  // Dynamically select the most relevant Question Bank based on the Exam / Post Title
  const getContextualQuestions = () => {
    const combinedContext = ((title || "") + " " + (subtitle || "")).toLowerCase();
    if (
      combinedContext.includes('bank') ||
      combinedContext.includes('bob') ||
      combinedContext.includes('baroda') ||
      combinedContext.includes('lbo') ||
      combinedContext.includes('ibps') ||
      combinedContext.includes('sbi') ||
      combinedContext.includes('rbi') ||
      combinedContext.includes('po') ||
      combinedContext.includes('clerk')
    ) {
      return bankingQuestions;
    }
    if (
      combinedContext.includes('railway') ||
      combinedContext.includes('rrb') ||
      combinedContext.includes('alp') ||
      combinedContext.includes('ntpc') ||
      combinedContext.includes('group d') ||
      combinedContext.includes('technician')
    ) {
      return railwayQuestions;
    }
    if (
      combinedContext.includes('army') ||
      combinedContext.includes('dental') ||
      combinedContext.includes('defense') ||
      combinedContext.includes('defence') ||
      combinedContext.includes('navy') ||
      combinedContext.includes('air force') ||
      combinedContext.includes('afms') ||
      combinedContext.includes('nda') ||
      combinedContext.includes('cds') ||
      combinedContext.includes('agniveer')
    ) {
      return defenseQuestions;
    }
    return generalGovtQuestions;
  };

  const quizList = (questions && questions.length > 0) ? questions : getContextualQuestions();

  // Selected options map: { [questionIndex]: optionIndex }
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const totalQuestions = quizList.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  const handleSelect = (qIdx, optIdx) => {
    if (isSubmitted) return; // Locked once submitted
    setSelectedAnswers(prev => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  // Calculate final score
  const score = Object.entries(selectedAnswers).reduce((acc, [qIdx, optIdx]) => {
    return optIdx === quizList[Number(qIdx)].correct ? acc + 1 : acc;
  }, 0);

  const handleSubmit = () => {
    if (answeredCount === 0) {
      alert("कृपया कम से कम 1 प्रश्न का उत्तर चुनें!");
      return;
    }
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  return (
    <div className="my-8 rounded-2xl border border-border bg-card shadow-sm overflow-hidden text-foreground">
      
      {/* Test Header Banner */}
      <div className="p-5 sm:p-6 border-b border-border bg-card-light/40">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            {badge}
          </span>
          <span className="text-xs font-semibold text-foreground-muted">
            {isSubmitted 
              ? `Score: ${score} / ${totalQuestions}` 
              : `Answered: ${answeredCount} / ${totalQuestions}`}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-foreground font-outfit mt-1 mb-1">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Score Result Card (Appears after submission at top) */}
      {isSubmitted && (
        <div className="m-5 sm:m-6 p-5 sm:p-6 rounded-xl border border-primary/30 bg-primary/5 text-center animate-fadeIn">
          <div className="text-4xl mb-2">
            {score === totalQuestions ? '🏆' : score >= 3 ? '👍' : '📚'}
          </div>
          <h4 className="text-xl sm:text-2xl font-extrabold text-foreground font-outfit mb-1">
            आपका स्कोर: {score} / {totalQuestions} सही! ({Math.round((score / totalQuestions) * 100)}%)
          </h4>
          <p className="text-sm text-foreground-muted mb-4">
            {score === totalQuestions 
              ? 'शानदार प्रदर्शन! आपकी तैयारी 100% सही दिशा में है!' 
              : score >= 3 
                ? 'बहुत बढ़िया! सभी प्रश्नों के विस्तृत हल (Explanation) नीचे चेक करें।' 
                : 'थोड़ी और मेहनत और रिवीजन की आवश्यकता है — नीचे सभी उत्तरों का हल ध्यान से पढ़ें।'}
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-border-light text-foreground text-xs font-bold transition-all shadow-sm"
          >
            🔄 टेस्ट फिर से दें (Reset Test)
          </button>
        </div>
      )}

      {/* Questions Paper (All 5 Questions listed directly on screen) */}
      <div className="p-5 sm:p-6 divide-y divide-border/40 flex flex-col gap-6">
        {quizList.map((item, qIdx) => {
          const userSelected = selectedAnswers[qIdx];
          const isCorrectAnswer = userSelected === item.correct;
          const isAnsweredThis = userSelected !== undefined;

          return (
            <div key={item.id || qIdx} className={qIdx > 0 ? "pt-6" : ""}>
              
              {/* Question Meta & Subject */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-primary">
                  Question {qIdx + 1} of {totalQuestions}
                </span>
                {item.sub && (
                  <span className="text-[11px] font-medium text-foreground-soft bg-border-light px-2.5 py-0.5 rounded-md">
                    {item.sub}
                  </span>
                )}
              </div>

              {/* Question Text */}
              <h4 className="text-base font-bold text-foreground mb-3.5 leading-relaxed">
                {item.q}
              </h4>

              {/* Options (A, B, C, D) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.opts.map((opt, optIdx) => {
                  const letters = ['A', 'B', 'C', 'D', 'E'];
                  const isThisSelected = userSelected === optIdx;
                  const isThisCorrect = optIdx === item.correct;

                  let optionStyle = "border-border bg-card hover:border-primary/50 hover:bg-card-light/40 text-foreground";
                  
                  if (!isSubmitted) {
                    if (isThisSelected) {
                      optionStyle = "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary";
                    }
                  } else {
                    // Post-submission styling
                    if (isThisCorrect) {
                      optionStyle = "border-emerald-500 bg-emerald-500/15 text-emerald-400 font-bold";
                    } else if (isThisSelected && !isThisCorrect) {
                      optionStyle = "border-rose-500 bg-rose-500/15 text-rose-400 font-bold";
                    } else {
                      optionStyle = "border-border/40 opacity-40 text-foreground-muted";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`text-left p-3 rounded-xl border flex items-center gap-3 transition-all text-sm select-none ${optionStyle}`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                        isSubmitted && isThisCorrect ? 'bg-emerald-500 text-white' :
                        isSubmitted && isThisSelected && !isThisCorrect ? 'bg-rose-500 text-white' :
                        !isSubmitted && isThisSelected ? 'bg-primary text-white' :
                        'bg-border-light text-foreground-soft'
                      }`}>
                        {letters[optIdx]}
                      </span>
                      <span className="flex-grow">{opt}</span>
                      
                      {isSubmitted && isThisCorrect && (
                        <span className="text-emerald-400 font-bold text-sm">✓</span>
                      )}
                      {isSubmitted && isThisSelected && !isThisCorrect && (
                        <span className="text-rose-400 font-bold text-sm">✕</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Status Badge (After submission) */}
              {isSubmitted && (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
                  {isAnsweredThis ? (
                    isCorrectAnswer ? (
                      <span className="text-emerald-400">✅ आपका उत्तर सही है!</span>
                    ) : (
                      <span className="text-rose-400">❌ आपका उत्तर गलत है (सही उत्तर: Option {['A', 'B', 'C', 'D'][item.correct]})</span>
                    )
                  ) : (
                    <span className="text-amber-400">⚠️ आपने यह प्रश्न हल नहीं किया (सही उत्तर: Option {['A', 'B', 'C', 'D'][item.correct]})</span>
                  )}
                </div>
              )}

              {/* Detailed Explanation Box (Revealed after submission) */}
              {isSubmitted && item.exp && (
                <div className="mt-3 p-3.5 rounded-xl bg-card-light/60 border border-border text-xs sm:text-sm text-foreground-muted leading-relaxed">
                  <span className="font-bold text-primary">💡 विस्तृत हल (Explanation): </span>
                  {item.exp}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Submit / Reset Action Footer */}
      <div className="p-5 sm:p-6 border-t border-border bg-card-light/30 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-foreground-muted">
          {!isSubmitted ? (
            <span>
              कुल <strong>{totalQuestions}</strong> में से <strong>{answeredCount}</strong> प्रश्नों के उत्तर चुने गए हैं।
            </span>
          ) : (
            <span>
              परिणाम: <strong>{score} / {totalQuestions} अंक</strong> प्राप्त हुए।
            </span>
          )}
        </div>

        {!isSubmitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}
          >
            🎯 टेस्ट सबमिट करें और स्कोर देखें (Submit Test)
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-border-light text-foreground text-xs font-bold transition-all"
          >
            🔄 फिर से टेस्ट दें (Retake Test)
          </button>
        )}
      </div>

    </div>
  );
}
