"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import api from "@/services/api";

type Question = {
  id: number;
  question_text: string;
  question_type: string;
  options: string[];
  explanation: string;
};
type Flashcard = { id: number; question: string; answer: string; hint?: string };
type AnswerFeedback = { is_correct: boolean; explanation: string; message: string };

function rowsFrom(response: any) {
  return Array.isArray(response) ? response : response?.results ?? [];
}

export default function DatabaseTopicActivities({ topicId }: { topicId: number }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/learning/questions/", { params: { topic: topicId } }),
      api.get("/learning/flashcards/", { params: { topic: topicId } }),
    ]).then(([questionResponse, cardResponse]) => {
      if (!active) return;
      setQuestions(rowsFrom(questionResponse.data).filter((item: Question) => item.question_type === "mcq"));
      setCards(rowsFrom(cardResponse.data));
      setQuestionIndex(0);
      setSelected("");
      setFeedback(null);
      setCardIndex(0);
      setShowAnswer(false);
    }).catch(() => {
      if (active) setError("Practice activities could not be loaded. Please refresh the page.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [topicId]);

  async function checkAnswer() {
    const question = questions[questionIndex];
    if (!question || !selected || feedback) return;
    try {
      const { data } = await api.post(`/learning/questions/${question.id}/check-answer/`, { answer: selected });
      setFeedback(data);
    } catch {
      setError("Your answer could not be checked. Please try again.");
    }
  }

  const currentQuestion = questions[questionIndex];
  const currentCard = cards[cardIndex];

  if (loading) return <p className="mt-4 text-sm text-slate-500">Loading practice and flashcards…</p>;
  if (!questions.length && !cards.length && !error) return null;

  return <div className="mt-5 space-y-4">
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {questions.length > 0 && <section className="rounded-xl border border-blue-100 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Practice MCQ</p><p className="text-xs text-slate-500">Question {questionIndex + 1} of {questions.length}</p></div>
        <button type="button" onClick={() => { setQuestionIndex(0); setSelected(""); setFeedback(null); }} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500"><RotateCcw size={13} />Restart</button>
      </div>
      <h4 className="mt-3 font-semibold text-slate-900">{currentQuestion?.question_text}</h4>
      <div className="mt-3 grid gap-2">
        {(currentQuestion?.options ?? []).map((option, index) => <button key={index} type="button" disabled={Boolean(feedback)} onClick={() => setSelected(option)} className={`rounded-lg border p-3 text-left text-sm ${selected === option ? "border-blue-500 bg-blue-50 text-blue-900" : "border-slate-200 hover:border-blue-300"} ${feedback ? "cursor-default" : ""}`}>
          <span className="mr-2 font-semibold">{String.fromCharCode(65 + index)}.</span>{option}
        </button>)}
      </div>
      {!feedback ? <button type="button" disabled={!selected} onClick={() => void checkAnswer()} className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Check answer</button> : <div className={`mt-4 rounded-lg p-3 text-sm ${feedback.is_correct ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}>
        <p className="font-semibold">{feedback.message}</p>{feedback.explanation && <p className="mt-1">{feedback.explanation}</p>}
        <button type="button" onClick={() => { setQuestionIndex((value) => (value + 1) % questions.length); setSelected(""); setFeedback(null); }} className="mt-3 inline-flex items-center gap-1 font-semibold text-blue-700">Next question <ChevronRight size={15} /></button>
      </div>}
    </section>}
    {cards.length > 0 && <section className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
      <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Flashcards</p><p className="text-xs text-slate-500">Card {cardIndex + 1} of {cards.length}</p></div><button type="button" onClick={() => setShowAnswer(false)} className="text-xs font-medium text-slate-500">Hide answer</button></div>
      <p className="mt-3 font-semibold text-slate-900">{currentCard?.question}</p>
      {showAnswer ? <p className="mt-3 rounded-lg bg-white p-3 text-sm leading-6 text-slate-700">{currentCard?.answer}</p> : <button type="button" onClick={() => setShowAnswer(true)} className="mt-3 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-800">Reveal answer</button>}
      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={() => { setCardIndex((value) => (value - 1 + cards.length) % cards.length); setShowAnswer(false); }} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600"><ChevronLeft size={16} />Previous</button>
        <button type="button" onClick={() => { setCardIndex((value) => (value + 1) % cards.length); setShowAnswer(false); }} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600">Next<ChevronRight size={16} /></button>
      </div>
    </section>}
  </div>;
}
