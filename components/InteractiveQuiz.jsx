'use client';

import React, { useState } from 'react';

export default function InteractiveQuiz({ 
  title = "Skill Test — Practice Mock Questions", 
  subtitle = "Attempt all 5 questions below and click 'Submit Test' to check your final score and detailed explanations!",
  badge = "🧠 LIVE PRACTICE TEST",
  questions = [] 
}) {
  // 5 Default High-Value Exam Questions (Class 10th / GDS level)
  const defaultQuestions = [
    {
      id: 1,
      sub: "📖 General Knowledge",
      q: "भारत में पिन कोड (PIN Code) प्रणाली की शुरुआत किस वर्ष हुई थी?",
      opts: ["1970", "1972", "1980", "1985"],
      correct: 1,
      exp: "PIN (Postal Index Number) प्रणाली भारत में 15 August 1972 को डाक संचार को तेज और सटीक बनाने के लिए शुरू की गई थी।"
    },
    {
      id: 2,
      sub: "🔢 Basic Mathematics",
      q: "If a train travels 60 km in 1.5 hours, what is its average speed?",
      opts: ["30 km/hr", "40 km/hr", "45 km/hr", "50 km/hr"],
      correct: 1,
      exp: "Speed = Distance / Time = 60 / 1.5 = 40 km/hr."
    },
    {
      id: 3,
      sub: "🌍 General Awareness",
      q: "विश्व डाक दिवस (World Post Day) प्रत्येक वर्ष किस तारीख को मनाया जाता है?",
      opts: ["9 October", "15 January", "24 October", "5 September"],
      correct: 0,
      exp: "World Post Day हर साल 9 October को 1874 में Universal Postal Union (UPU) की स्थापना की याद में मनाया जाता है।"
    },
    {
      id: 4,
      sub: "🔢 Basic Mathematics",
      q: "25% of 400 is equal to which of the following values?",
      opts: ["50", "75", "100", "125"],
      correct: 2,
      exp: "Calculation: (25 / 100) × 400 = 100."
    },
    {
      id: 5,
      sub: "📜 History & Heritage",
      q: "भारत में सबसे पहला डाकघर (Post Office) किस शहर में खोला गया था?",
      opts: ["Mumbai", "Delhi", "Chennai", "Kolkata (Calcutta)"],
      correct: 3,
      exp: "भारत का पहला आधिकारिक डाकघर East India Company द्वारा 1727 में Kolkata (Calcutta) में स्थापित किया गया था।"
    }
  ];

  const quizList = (questions && questions.length > 0) ? questions : defaultQuestions;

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
