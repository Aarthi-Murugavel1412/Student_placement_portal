// frontend/src/pages/AssessmentPage.jsx
import { useState } from "react";
import axios from "axios";

const TOTAL_QUESTIONS = 5;
const skills = ["DSA", "OOP"];

export default function AssessmentPage() {
  const [skill, setSkill] = useState("DSA");
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [theta, setTheta] = useState(0);
  const [askedIds, setAskedIds] = useState([]);
  const [answered, setAnswered] = useState([]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchNext = async (currentTheta, currentAsked) => {
    setLoading(true);
    setSelected(null);
    setFeedback(null);
    try {
      const res = await axios.get("/api/assessment/next", {
        params: { theta: currentTheta, skill, askedIds: currentAsked },
        headers,
      });
      setQuestion(res.data);
    } catch {
      setFinished(true);
    }
    setLoading(false);
  };

  const handleStart = () => {
    setStarted(true);
    setTheta(0);
    setAskedIds([]);
    setAnswered([]);
    setCorrectCount(0);
    setFinished(false);
    fetchNext(0, []);
  };

  const handleAnswer = async (option) => {
    if (selected) return;
    setSelected(option);
    try {
      const res = await axios.post(
        "/api/assessment/submit",
        {
          theta,
          questionId: question._id,
          selectedAnswer: option,
        },
        { headers },
      );

      const { correct, newTheta, correctAnswer } = res.data;
      setFeedback({ correct, correctAnswer });
      setTheta(newTheta);

      const newAnswered = [
        ...answered,
        {
          questionId: question._id,
          questionText: question.questionText,
          selectedAnswer: option,
          correct,
          difficulty: question.difficulty,
          skill: question.skill,
        },
      ];
      setAnswered(newAnswered);
      if (correct) setCorrectCount((c) => c + 1);

      const newAsked = [...askedIds, question._id];
      setAskedIds(newAsked);

      setTimeout(async () => {
        if (newAnswered.length >= TOTAL_QUESTIONS) {
          await axios.post(
            "/api/assessment/save",
            {
              studentId,
              jobRole: skill,
              questions: newAnswered,
              abilityScore: parseFloat(newTheta.toFixed(2)),
              totalQuestions: newAnswered.length,
              correctCount: newAnswered.filter((q) => q.correct).length,
            },
            { headers },
          );
          setFinished(true);
        } else {
          fetchNext(newTheta, newAsked);
        }
      }, 1200);
    } catch (err) {
      alert("Error submitting answer");
    }
  };

  const abilityLabel = (t) => {
    if (t >= 2) return { label: "Expert", color: "#2dc653" };
    if (t >= 0.5) return { label: "Proficient", color: "#4361ee" };
    if (t >= -0.5) return { label: "Intermediate", color: "#f4a261" };
    return { label: "Beginner", color: "#e63946" };
  };

  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        maxWidth: 700,
        margin: "0 auto",
      }}
    >
      <h2 style={{ color: "#1a1a2e" }}>🧠 Adaptive Assessment (IRT)</h2>

      {!started && (
        <div>
          <p style={{ color: "#555" }}>
            Questions adapt to your ability level in real time using Item
            Response Theory.
          </p>
          <label>
            <strong>Select Skill: </strong>
          </label>
          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              border: "1px solid #ccc",
              marginLeft: 8,
            }}
          >
            {skills.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <br />
          <br />
          <button
            onClick={handleStart}
            style={{
              background: "#4361ee",
              color: "#fff",
              border: "none",
              padding: "10px 28px",
              borderRadius: 8,
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            Start Assessment
          </button>
        </div>
      )}

      {started && !finished && question && (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "1rem",
            }}
          >
            <span style={{ color: "#555" }}>
              Question {answered.length + 1} of {TOTAL_QUESTIONS}
            </span>
            <span style={{ color: "#4361ee", fontWeight: 600 }}>
              Ability: {theta.toFixed(2)} ({abilityLabel(theta).label})
            </span>
          </div>

          {/* Progress bar */}
          <div
            style={{
              background: "#e0e0e0",
              borderRadius: 8,
              height: 8,
              marginBottom: "1.5rem",
            }}
          >
            <div
              style={{
                background: "#4361ee",
                height: 8,
                borderRadius: 8,
                width: `${(answered.length / TOTAL_QUESTIONS) * 100}%`,
                transition: "width 0.4s",
              }}
            />
          </div>

          <div
            style={{
              background: "#f4f6fb",
              borderRadius: 12,
              padding: "1.5rem",
              marginBottom: "1rem",
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 16, marginBottom: "1rem" }}>
              {question.questionText}
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.8rem",
              }}
            >
              {question.options.map((opt, i) => {
                let bg = "#fff";
                if (selected) {
                  if (opt === feedback?.correctAnswer) bg = "#d4edda";
                  else if (opt === selected && !feedback?.correct)
                    bg = "#f8d7da";
                }
                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(opt)}
                    disabled={!!selected}
                    style={{
                      background: bg,
                      border: "2px solid #ddd",
                      borderRadius: 8,
                      padding: "10px 14px",
                      textAlign: "left",
                      cursor: selected ? "default" : "pointer",
                      fontSize: 14,
                      transition: "background 0.3s",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && (
            <p
              style={{
                color: feedback.correct ? "#2dc653" : "#e63946",
                fontWeight: 600,
              }}
            >
              {feedback.correct
                ? "✅ Correct!"
                : `❌ Wrong! Answer: ${feedback.correctAnswer}`}
            </p>
          )}

          {loading && <p style={{ color: "#aaa" }}>Loading next question...</p>}
        </div>
      )}

      {finished && (
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <h3>✅ Assessment Complete!</h3>
          <div
            style={{
              background: "#f4f6fb",
              borderRadius: 12,
              padding: "2rem",
              display: "inline-block",
              minWidth: 280,
            }}
          >
            <p style={{ fontSize: 18 }}>
              Score:{" "}
              <strong>
                {correctCount} / {TOTAL_QUESTIONS}
              </strong>
            </p>
            <p style={{ fontSize: 18 }}>
              Ability (θ):{" "}
              <strong style={{ color: abilityLabel(theta).color }}>
                {theta.toFixed(2)}
              </strong>
            </p>
            <p style={{ fontSize: 18 }}>
              Level:{" "}
              <strong style={{ color: abilityLabel(theta).color }}>
                {abilityLabel(theta).label}
              </strong>
            </p>
          </div>
          <br />
          <br />
          <button
            onClick={handleStart}
            style={{
              background: "#4361ee",
              color: "#fff",
              border: "none",
              padding: "10px 28px",
              borderRadius: 8,
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            Retake Assessment
          </button>
        </div>
      )}
    </div>
  );
}
