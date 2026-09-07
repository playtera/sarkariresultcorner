'use client';

import React, { useState } from 'react';

export default function InteractiveQuiz({ 
  title = "Exam Mock Test Practice", 
  subtitle = "Test your preparation with these practice questions!",
  badge = "📝 EXAM PRACTICE",
  questions = [] 
}) {
  // Default sample questions if none provided
  const defaultQuestions = [
    {
      id: 1,
      sub: "📖 General Knowledge",
      q: "भारत में पिन कोड (PIN Code) प्रणाली की शुरुआत कब हुई थी?",
      opts: ["1970", "1972", "1980", "1985"],
      correct: 1,
      exp: "PIN (Postal Index Number) System India में 15 August 1972 को introduce किया गया था।"
    },
    {
      id: 2,
      sub: "🔢 Basic Mathematics",
      q: "If a train travels 60 km in 1.5 hours, what is its speed?",
      opts: ["30 km/hr", "40 km/hr", "45 km/hr", "50 km/hr"],
      correct: 1,
      exp: "Speed = Distance / Time ➔ 60 / 1.5 = 40 km/hr."
    },
    {
      id: 3,
      sub: "🌍 General Awareness",
      q: "विश्व डाक दिवस (World Post Day) कब मनाया जाता है?",
      opts: ["9 October", "15 January", "24 October", "5 September"],
      correct: 0,
      exp: "World Post Day हर साल 9 October को Universal Postal Union की स्थापना की याद में मनाया जाता है।"
    },
    {
      id: 4,
      sub: "🔢 Basic Mathematics",
      q: "25% of 400 is equal to:",
      opts: ["50", "75", "100", "125"],
      correct: 2,
      exp: "25/100 * 400 = 100."
    },
    {
      id: 5,
      sub: "📜 History & Heritage",
      q: "India का सबसे पहला Post Office कहाँ खुला था?",
      opts: ["Mumbai", "Delhi", "Chennai", "Kolkata (Calcutta)"],
      correct: 3,
      exp: "India का पहला Post Office East India Company द्वारा 1727 में Kolkata में open किया गया था।"
    }
  ];

  const quizList = (questions && questions.length > 0) ? questions : defaultQuestions;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQ = quizList[currentIndex];
  const progressPercent = ((currentIndex + (isAnswered ? 1 : 0)) / quizList.length) * 100;

  const handleSelectOption = (index) => {
    if (isAnswered) return;

    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correct;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    setUserAnswers(prev => [...prev, {
      selected: index,
      correct: currentQ.correct,
      isCorrect,
      question: currentQ
    }]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < quizList.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setUserAnswers([]);
    setIsCompleted(false);
  };

  return (
    <div className="my-8 rounded-2xl overflow-hidden shadow-xl border border-border text-foreground transition-all duration-300" style={{ background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.4), rgba(15, 23, 42, 0.8))' }}>
      
      {/* Header Banner */}
      <div className="p-5 sm:p-6 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
            {badge}
          </span>
          <span className="text-xs font-bold text-white/90">
            {isCompleted ? `${quizList.length} / ${quizList.length}` : `${currentIndex + 1} / ${quizList.length}`}
          </span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white mb-1" style={{ color: '#ffffff' }}>
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-white/80">
          {subtitle}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-white/20 h-1.5 rounded-full mt-4 overflow-hidden">
          <div 
            className="bg-white h-full transition-all duration-300 rounded-full"
            style={{ width: `${isCompleted ? 100 : progressPercent}%` }}
          />
        </div>
      </div>

      {/* Quiz Body */}
      <div className="p-5 sm:p-6">
        {!isCompleted ? (
          <div>
            {/* Subject Tag */}
            {currentQ.sub && (
              <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 bg-primary/10 text-primary border border-primary/20">
                {currentQ.sub}
              </span>
            )}

            {/* Question Text */}
            <h4 className="text-base sm:text-lg font-bold text-foreground mb-4 leading-relaxed">
              {currentQ.q}
            </h4>

            {/* Options List */}
            <div className="flex flex-col gap-2.5">
              {currentQ.opts.map((option, idx) => {
                const letters = ['A', 'B', 'C', 'D', 'E'];
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correct;

                let btnStyle = "border-border bg-card/40 hover:bg-primary/5 hover:border-primary/40 text-foreground";
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = "border-emerald-500 bg-emerald-500/15 text-emerald-400 font-bold shadow-sm shadow-emerald-500/20";
                  } else if (isSelected) {
                    btnStyle = "border-rose-500 bg-rose-500/15 text-rose-400 font-bold shadow-sm shadow-rose-500/20";
                  } else {
                    btnStyle = "border-border/50 opacity-50 text-foreground-muted";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={isAnswered}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3 transition-all duration-200 text-sm ${btnStyle}`}
                  >
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                      isAnswered && isCorrect ? 'bg-emerald-500 text-white' :
                      isAnswered && isSelected ? 'bg-rose-500 text-white' :
                      'bg-border-light text-foreground-muted'
                    }`}>
                      {letters[idx] || (idx + 1)}
                    </span>
                    <span className="flex-grow">{option}</span>
                    {isAnswered && isCorrect && (
                      <span className="text-emerald-400 font-bold text-base">✓</span>
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <span className="text-rose-400 font-bold text-base">✕</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation Box */}
            {isAnswered && currentQ.exp && (
              <div className="mt-4 p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs sm:text-sm text-indigo-200 leading-relaxed animate-fadeIn">
                <span className="font-bold text-indigo-300">💡 Explanation: </span>
                {currentQ.exp}
              </div>
            )}

            {/* Next Button */}
            {isAnswered && (
              <button
                type="button"
                onClick={handleNext}
                className="w-full mt-5 py-3 rounded-xl font-bold text-sm text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
              >
                {currentIndex + 1 >= quizList.length ? 'Result देखो 🎯' : 'Next Question →'}
              </button>
            )}
          </div>
        ) : (
          /* Result Summary Screen */
          <div className="text-center py-4">
            <div className="text-5xl mb-3">
              {score === quizList.length ? '🏆' : score >= 3 ? '👍' : '📚'}
            </div>
            
            <h4 className="text-xl sm:text-2xl font-extrabold text-foreground mb-1 font-outfit">
              {score} / {quizList.length} सही!
            </h4>
            
            <p className="text-sm text-foreground-muted mb-4 font-medium">
              {score === quizList.length ? 'Shabash! Aapki tayari 100% full proof hai!' : 
               score >= 3 ? 'Bahut badhiya! Thodi aur practice se full score aayega!' : 
               'Thoda aur revision ki zarurat hai — basic concepts dubara padhein!'}
            </p>

            {/* Score percentage bar */}
            <div className="w-full max-w-md mx-auto bg-border-light h-3 rounded-full overflow-hidden mb-6">
              <div 
                className="h-full rounded-full transition-all duration-700"
                style={{ 
                  width: `${(score / quizList.length) * 100}%`,
                  background: score >= 4 ? '#10b981' : score >= 3 ? '#3b82f6' : '#f59e0b' 
                }}
              />
            </div>

            {/* Questions Review List */}
            <div className="text-left max-w-lg mx-auto mb-6 flex flex-col gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-foreground-soft mb-1">
                Question Review:
              </div>
              {userAnswers.map((item, i) => (
                <div 
                  key={i} 
                  className={`p-3 rounded-xl border flex items-center gap-3 text-xs ${
                    item.isCorrect 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                  }`}
                >
                  <span className="font-bold text-sm">
                    {item.isCorrect ? '✅' : '❌'}
                  </span>
                  <div className="flex-grow">
                    <p className="font-semibold text-foreground line-clamp-1">{item.question.q}</p>
                    <p className="text-[11px] opacity-80">
                      Answer: {item.question.opts[item.question.correct]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-3 max-w-sm mx-auto">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3 px-4 rounded-xl border border-border bg-card hover:bg-border-light text-foreground font-bold text-sm transition-all flex items-center justify-center gap-2"
              >
                🔄 फिर Try करो
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
