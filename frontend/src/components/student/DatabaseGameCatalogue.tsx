"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Gamepad2, LoaderCircle, RotateCcw, Trophy } from "lucide-react";
import api from "@/services/api";

type GameQuestion = {
  id: number;
  question_id: number;
  sequence: number;
  points: number;
  prompt: string;
  question_type: string;
  code_snippet?: string;
  options: Array<string | { value?: string; label?: string; text?: string }>;
  hint?: string;
};
type Game = {
  id: number;
  game_key: string;
  title: string;
  description: string;
  version: number;
  chapter_number: number;
  chapter_title: string;
  questions: GameQuestion[];
};
type QuestionResult = {
  question_id: number;
  selected_answer: string;
  is_correct: boolean;
  correct_option_index: number | null;
  correct_answer: string | null;
  explanation?: string;
};
type Result = {
  score: number;
  max_score: number;
  correct_count: number;
  incorrect_count: number;
  completion_percentage: number;
  question_results: QuestionResult[];
};

function optionText(option: GameQuestion["options"][number]): string {
  if (typeof option === "string") return option;
  return String(option.label ?? option.text ?? option.value ?? "");
}

export default function DatabaseGameCatalogue({ chapterNumber, courseId }: { chapterNumber: number; courseId: number }) {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [hintVisible, setHintVisible] = useState(false);

  async function loadGames() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/learning/games/", { params: { chapter_number: chapterNumber, course_id: courseId } });
      const rows = Array.isArray(data) ? data : data?.results ?? [];
      setGames(rows);
    } catch (err: any) {
      setError(err?.response?.status === 401
        ? "Your session has expired. Please sign in again to load games."
        : "Games could not be loaded. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadGames();
  }, [chapterNumber, courseId]);

  async function startGame(game: Game) {
    setError("");
    setResult(null);
    setAnswers({});
    setQuestionIndex(0);
    setHintVisible(false);
    try {
      const { data } = await api.post(`/learning/games/${game.id}/start/`);
      setAttemptId(data.attempt_id);
      setActiveGame(game);
    } catch (err: any) {
      setError(err?.response?.status === 401
        ? "Your session has expired. Please sign in again."
        : err?.response?.data?.detail ?? "Could not start this game. Please try again.");
    }
  }

  async function submitGame() {
    if (!activeGame || !attemptId || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const responses = activeGame.questions.map((question) => ({
        question_id: question.question_id,
        selected_answer: answers[question.question_id] ?? "",
      }));
      const { data } = await api.post(`/learning/game-attempts/${attemptId}/submit/`, { responses });
      setResult(data);
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Your answers could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18} />Loading games from the question bank…</div>;

  if (activeGame) {
    const answered = Object.values(answers).filter(Boolean).length;
    return <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => { setActiveGame(null); setAttemptId(null); setResult(null); }} className="text-sm font-semibold text-blue-700">← All games</button>
        <span className="text-xs text-slate-500">{activeGame.title}</span>
      </div>
      {result ? <div className="space-y-5">
        <div className="rounded-2xl border border-green-200 bg-white p-6 text-center">
          <Trophy className="mx-auto text-amber-500" size={36} />
          <h3 className="mt-3 text-xl font-bold text-slate-900">Game completed!</h3>
          <p className="mt-2 text-3xl font-bold text-blue-700">{result.score} / {result.max_score}</p>
          <p className="mt-2 text-sm text-slate-600">{result.correct_count} correct · {result.incorrect_count} incorrect · {result.completion_percentage}%</p>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Answer review</h3>
          {activeGame.questions.map((question, index) => {
            const feedback = result.question_results?.find((item) => item.question_id === question.question_id);
            return <article key={question.id} className={`rounded-xl border p-4 ${feedback?.is_correct ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
              <div className="flex items-start gap-2">
                <span className={`mt-0.5 text-sm font-bold ${feedback?.is_correct ? "text-green-700" : "text-red-700"}`}>{feedback?.is_correct ? "✓ Correct" : "✕ Incorrect"}</span>
                <p className="font-semibold text-slate-900">Q{index + 1}. {question.prompt}</p>
              </div>
              <div className="mt-3 space-y-2">
                {question.options.map((option, optionIndex) => {
                  const value = optionText(option);
                  const isCorrectOption = feedback?.correct_option_index === optionIndex ||
                    (feedback?.correct_option_index == null && feedback?.correct_answer === value);
                  const isSelected = feedback?.selected_answer === value;
                  return <div key={optionIndex} className={`rounded-lg border px-3 py-2 text-sm ${isCorrectOption ? "border-green-400 bg-green-100 text-green-900" : isSelected ? "border-red-400 bg-red-100 text-red-900" : "border-slate-200 bg-white text-slate-700"}`}>
                    <span className="mr-2 font-semibold">{String.fromCharCode(65 + optionIndex)}.</span>{value}
                    {isCorrectOption && <span className="ml-2 font-semibold">Correct answer</span>}
                    {isSelected && !feedback?.is_correct && <span className="ml-2 font-semibold">Your answer</span>}
                    {isSelected && feedback?.is_correct && <span className="ml-2 font-semibold">Your answer</span>}
                  </div>;
                })}
              </div>
              {feedback?.explanation && <p className="mt-3 rounded-lg bg-white/80 p-3 text-sm text-slate-700"><strong>Explanation:</strong> {feedback.explanation}</p>}
            </article>;
          })}
        </div>
        <div className="text-center">
          <button onClick={() => { setActiveGame(null); setAttemptId(null); setResult(null); void loadGames(); }} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Back to games</button>
        </div>
      </div> : <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between text-xs text-slate-500"><span>Question {answered + 1} of {activeGame.questions.length}</span><span>{answered} answered</span></div>
        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-blue-600" style={{ width: `${answered / activeGame.questions.length * 100}%` }} /></div>
        {activeGame.questions.map((question, index) => (
          <div key={question.id} className={index === questionIndex ? "block" : "hidden"}>
            <h3 className="text-lg font-semibold leading-8 text-slate-900">{question.prompt}</h3>
            {question.code_snippet && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm text-emerald-100"><code>{question.code_snippet}</code></pre>}
            <div className="mt-5 space-y-3">
              {question.options.map((option, optionIndex) => {
                const value = optionText(option);
                const selected = answers[question.question_id] === value;
                return <button key={optionIndex} type="button" onClick={() => setAnswers((old) => ({ ...old, [question.question_id]: value }))} className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm ${selected ? "border-blue-500 bg-blue-50 text-blue-900" : "border-slate-200 bg-white hover:border-blue-300"}`}>
                  <span className="font-semibold">{String.fromCharCode(65 + optionIndex)}.</span><span>{value}</span>
                </button>;
              })}
            </div>
            {question.hint && <div className="mt-4"><button onClick={() => setHintVisible((old) => !old)} className="text-sm font-medium text-amber-700">{hintVisible ? "Hide hint" : "Need a hint?"}</button>{hintVisible && <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{question.hint}</p>}</div>}
            <div className="mt-6 flex justify-between gap-3">
              <button disabled={index === 0} onClick={() => setQuestionIndex((value) => Math.max(0, value - 1))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Previous</button>
              {index < activeGame.questions.length - 1
                ? <button disabled={!answers[question.question_id]} onClick={() => setQuestionIndex((value) => Math.min(activeGame.questions.length - 1, value + 1))} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Next question</button>
                : <button onClick={() => void submitGame()} disabled={submitting} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Submitting…" : "Submit game"}</button>}
            </div>
          </div>
        ))}
      </div>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </section>;
  }

  return <section className="space-y-4">
    <div className="flex items-center gap-2"><Gamepad2 className="text-blue-700" size={21} /><div><h3 className="font-semibold text-slate-900">Chapter {chapterNumber} games</h3><p className="text-xs text-slate-500">Questions are loaded from the central question bank.</p></div></div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!games.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No published games are available for this chapter yet.</div> : <div className="grid gap-4 sm:grid-cols-2">
      {games.map((game, index) => <article key={game.id} className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">GAME {String(index + 1).padStart(2, "0")}</p>
        <h4 className="mt-2 font-semibold text-slate-900">{game.title}</h4>
        <p className="mt-2 text-sm leading-6 text-slate-600">{game.description}</p>
        <button onClick={() => void startGame(game)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><CheckCircle2 size={16} />Play game</button>
      </article>)}
    </div>}
    <button onClick={() => void loadGames()} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500"><RotateCcw size={14} />Refresh games</button>
  </section>;
}
