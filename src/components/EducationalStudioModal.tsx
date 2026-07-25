import React, { useState } from 'react';
import { 
  X, 
  GraduationCap, 
  HelpCircle, 
  BookOpen, 
  Sparkles, 
  RotateCw, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft,
  FileText,
  Calculator,
  Languages,
  ArrowRight
} from 'lucide-react';
import { QuizData, QuizQuestion } from '../types';

interface EducationalStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendPromptToChat: (prompt: string) => void;
}

export const EducationalStudioModal: React.FC<EducationalStudioModalProps> = ({
  isOpen,
  onClose,
  onSendPromptToChat,
}) => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'math' | 'flashcards' | 'translator'>('quiz');

  // Quiz generator state
  const [quizTopic, setQuizTopic] = useState('');
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [userScore, setUserScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  // Flashcards state
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Math solver state
  const [mathExpression, setMathExpression] = useState('');

  // Translator state
  const [translateText, setTranslateText] = useState('');
  const [targetLang, setTargetLang] = useState('Urdu');

  if (!isOpen) return null;

  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim()) return;
    setIsGeneratingQuiz(true);
    setQuizData(null);
    setCurrentQuestionIndex(0);
    setUserScore(0);
    setSelectedOption(null);
    setShowExplanation(false);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: quizTopic.trim(), count: 5 }),
      });

      if (res.ok) {
        const data = await res.json();
        setQuizData(data);
      } else {
        alert('Failed to generate quiz. Please try again.');
      }
    } catch (err) {
      console.error('Quiz error:', err);
      alert('Error connecting to server.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null || !quizData) return;
    setSelectedOption(index);
    setShowExplanation(true);

    if (index === quizData.questions[currentQuestionIndex].correctIndex) {
      setUserScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    setCurrentQuestionIndex((prev) => prev + 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="w-full max-w-3xl rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-purple-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-100">NovaMind Education & Study Hub</h2>
              <p className="text-xs text-zinc-400">Interactive quizzes, flashcards, math solver & translations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-100 rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex border-b border-zinc-800 bg-zinc-900/30 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all ${
              activeTab === 'quiz'
                ? 'border-purple-400 text-purple-300 bg-zinc-900'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Interactive Quiz</span>
          </button>
          <button
            onClick={() => setActiveTab('math')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all ${
              activeTab === 'math'
                ? 'border-purple-400 text-purple-300 bg-zinc-900'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Math & STEM Solver</span>
          </button>
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all ${
              activeTab === 'flashcards'
                ? 'border-purple-400 text-purple-300 bg-zinc-900'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Flashcard Deck</span>
          </button>
          <button
            onClick={() => setActiveTab('translator')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition-all ${
              activeTab === 'translator'
                ? 'border-purple-400 text-purple-300 bg-zinc-900'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span>Translation</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar text-zinc-200 text-sm">
          {/* TAB 1: QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-6">
              {!quizData ? (
                <div className="space-y-4 max-w-lg mx-auto text-center py-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 mx-auto flex items-center justify-center">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-100">AI Quiz Generator</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Type any topic (e.g. "Human Heart Anatomy", "World History 1945", "Python Data Structures")
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={quizTopic}
                      onChange={(e) => setQuizTopic(e.target.value)}
                      placeholder="Enter subject or topic..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-purple-500 text-sm"
                    />
                    <button
                      onClick={handleGenerateQuiz}
                      disabled={isGeneratingQuiz || !quizTopic.trim()}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-md"
                    >
                      {isGeneratingQuiz ? 'Generating...' : 'Start Quiz'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 max-w-xl mx-auto">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-zinc-100 text-base">{quizData.title}</h3>
                      <p className="text-xs text-zinc-400">{quizData.summary}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-mono text-xs font-bold">
                      Score: {userScore} / {quizData.questions.length}
                    </span>
                  </div>

                  {currentQuestionIndex < quizData.questions.length ? (
                    <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
                      <div className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                        Question {currentQuestionIndex + 1} of {quizData.questions.length}
                      </div>

                      <p className="font-bold text-sm text-zinc-100">
                        {quizData.questions[currentQuestionIndex].question}
                      </p>

                      <div className="space-y-2 pt-2">
                        {quizData.questions[currentQuestionIndex].options.map((opt, i) => {
                          const isCorrect = i === quizData.questions[currentQuestionIndex].correctIndex;
                          const isSelected = selectedOption === i;

                          let btnStyle = 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700';
                          if (selectedOption !== null) {
                            if (isCorrect) btnStyle = 'bg-emerald-500/20 border-emerald-500/80 text-emerald-300 font-bold';
                            else if (isSelected) btnStyle = 'bg-rose-500/20 border-rose-500/80 text-rose-300';
                          }

                          return (
                            <button
                              key={i}
                              onClick={() => handleSelectOption(i)}
                              disabled={selectedOption !== null}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {selectedOption !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                              {selectedOption !== null && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400" />}
                            </button>
                          );
                        })}
                      </div>

                      {showExplanation && (
                        <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-200 space-y-1">
                          <span className="font-bold">Explanation: </span>
                          <span>{quizData.questions[currentQuestionIndex].explanation}</span>
                        </div>
                      )}

                      {selectedOption !== null && (
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={handleNextQuestion}
                            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center gap-1.5"
                          >
                            <span>Next Question</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-4">
                      <h4 className="text-lg font-bold text-zinc-100">Quiz Completed! 🎉</h4>
                      <p className="text-sm text-zinc-300">
                        You scored <span className="text-purple-400 font-bold">{userScore}</span> out of {quizData.questions.length}
                      </p>
                      <button
                        onClick={() => setQuizData(null)}
                        className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all"
                      >
                        Try Another Topic
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MATH & STEM */}
          {activeTab === 'math' && (
            <div className="space-y-4 max-w-lg mx-auto">
              <div className="text-center space-y-1">
                <h3 className="font-bold text-zinc-100">Step-by-Step Math & Physics Solver</h3>
                <p className="text-xs text-zinc-400">Enter any equation, calculus problem, or physics question</p>
              </div>

              <textarea
                value={mathExpression}
                onChange={(e) => setMathExpression(e.target.value)}
                placeholder="e.g. Solve 2x^2 + 5x - 12 = 0 showing all factoring steps"
                rows={3}
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-purple-500 text-sm"
              />

              <button
                onClick={() => {
                  if (mathExpression.trim()) {
                    onSendPromptToChat(`Solve this math problem step-by-step with full work:\n\n${mathExpression}`);
                    onClose();
                  }
                }}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Solve Step-by-Step in Main Chat</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 3: FLASHCARDS */}
          {activeTab === 'flashcards' && (
            <div className="space-y-4 max-w-lg mx-auto text-center">
              {quizData && quizData.flashcards?.length > 0 ? (
                <div className="space-y-4">
                  <div
                    onClick={() => setIsCardFlipped(!isCardFlipped)}
                    className="h-56 p-6 rounded-2xl bg-gradient-to-tr from-zinc-900 to-zinc-950 border border-purple-500/40 shadow-xl flex items-center justify-center cursor-pointer transition-all hover:scale-[1.02]"
                  >
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-wider text-purple-400 font-mono">
                        {isCardFlipped ? 'Answer / Definition' : 'Term / Question (Click to Flip)'}
                      </span>
                      <p className="text-base font-bold text-zinc-100">
                        {isCardFlipped
                          ? quizData.flashcards[flashcardIndex].back
                          : quizData.flashcards[flashcardIndex].front}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        setIsCardFlipped(false);
                        setFlashcardIndex((prev) => Math.max(0, prev - 1));
                      }}
                      disabled={flashcardIndex === 0}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 text-xs text-zinc-300 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-zinc-500 font-mono">
                      Card {flashcardIndex + 1} of {quizData.flashcards.length}
                    </span>
                    <button
                      onClick={() => {
                        setIsCardFlipped(false);
                        setFlashcardIndex((prev) => Math.min(quizData.flashcards.length - 1, prev + 1));
                      }}
                      disabled={flashcardIndex === quizData.flashcards.length - 1}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 text-xs text-zinc-300 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-xs text-zinc-400 space-y-2">
                  <p>Generate a Quiz first to automatically create a flashcard deck!</p>
                  <button
                    onClick={() => setActiveTab('quiz')}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs"
                  >
                    Go to Quiz Generator
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: TRANSLATION */}
          {activeTab === 'translator' && (
            <div className="space-y-4 max-w-lg mx-auto">
              <div className="text-center">
                <h3 className="font-bold text-zinc-100">Instant Multilingual Translator</h3>
                <p className="text-xs text-zinc-400">Translate any text with natural grammar and tone</p>
              </div>

              <textarea
                value={translateText}
                onChange={(e) => setTranslateText(e.target.value)}
                placeholder="Enter text to translate..."
                rows={3}
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-purple-500 text-sm"
              />

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400">Target Language</label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none"
                >
                  {['Urdu', 'Arabic', 'Spanish', 'French', 'German', 'Hindi', 'Chinese', 'Japanese', 'Turkish', 'English'].map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => {
                  if (translateText.trim()) {
                    onSendPromptToChat(`Translate the following text accurately into ${targetLang}:\n\n"${translateText}"`);
                    onClose();
                  }
                }}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all"
              >
                Translate in NovaMind Chat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
