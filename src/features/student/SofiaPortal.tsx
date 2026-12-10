import { useState } from "react";
import {
  BookOpen,
  Pencil,
  ClipboardCheck,
  ChartNoAxesColumn,
  Home,
  LogOut,
  ArrowRight,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import {
  difficultyLabels,
  exam,
  examItems,
  examTotal,
  lessons,
  questions,
  topics,
  type Difficulty,
  type Question,
  type Topic,
} from "./content";
import {
  correctAnswer,
  examScore,
  answeredItem,
  itemScore,
  practiceGrade,
  gradeBands,
  recentByQuestion,
  recommend,
  type ExamDraft,
} from "./state";
import { useStudentState } from "./useStudentState";
import {
  diagnoseAnswer,
  entireTextModel,
  getExamFeedback,
  practiceFeedback,
  type Explanation,
} from "./feedback";
import { AutomaticExamFeedback, ChoiceInputs, TextComparison } from "./ExamFeedback";
import "./student.css";

type Page = "home" | "review" | "practice" | "exams" | "progress" | "mistakes";
const nav = [
  { id: "home", label: "Koti", icon: Home },
  { id: "review", label: "Kertaa", icon: BookOpen },
  { id: "practice", label: "Harjoittele", icon: Pencil },
  { id: "exams", label: "Kokeet", icon: ClipboardCheck },
  { id: "progress", label: "Osaaminen", icon: ChartNoAxesColumn },
] as const;
const topicList = Object.keys(topics) as Topic[];

function FeedbackExplanation({
  detail,
  diagnosis,
}: {
  detail: Explanation | undefined;
  diagnosis?: string | null;
}) {
  return (
    <div className="student-feedback-details">
      {diagnosis && (
        <div>
          <strong>Mikä muuttui?</strong>
          <p>{diagnosis}</p>
        </div>
      )}
      {detail && (
        <>
          <div>
            <strong>Miksi näin?</strong>
            <p>{detail.why}</p>
          </div>
          <div className="student-feedback-tip">
            <strong>Muista seuraavalla kerralla</strong>
            <p>{detail.remember}</p>
          </div>
        </>
      )}
    </div>
  );
}

export function SofiaPortal({
  onSignOut,
  signOutError,
}: {
  onSignOut: () => void;
  signOutError: string;
}) {
  const { state, update, status, loaded, sync } = useStudentState();
  const [page, setPage] = useState<Page>("home");
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "auto">("auto");
  const [active, setActive] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [examId, setExamId] = useState<string | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const latest = recentByQuestion(state);
  const mistakes = questions.filter((q) => latest.get(q.id)?.correct === false);
  const completed = state.drafts.filter((d) => d.submitted);
  const incomplete = state.drafts.filter((d) => !d.submitted).at(-1);
  const draft = state.drafts.find((d) => d.id === examId);
  const solved = questions.filter((q) => latest.get(q.id)?.correct).length;
  function go(p: Page) {
    setPage(p);
    setExamId(null);
    setConfirmSubmit(false);
    setActive(null);
    setFeedback(null);
    setAnswer("");
  }
  function chooseQuestion(q: Question) {
    setActive(q);
    setAnswer("");
    setFeedback(null);
  }
  function nextQuestion(mistakeOnly = false) {
    const choices = mistakeOnly
      ? mistakes
      : recommend(state, topic === "all" ? undefined : topic).filter(
          (q) => difficulty === "auto" || q.difficulty === difficulty,
        );
    const next = choices.find((q) => q.id !== active?.id) ?? choices[0];
    if (next) chooseQuestion(next);
    else {
      setActive(null);
      setFeedback(null);
    }
  }
  function check() {
    if (!active || !answer.trim() || feedback !== null) return;
    const correct = correctAnswer(answer, active.answers);
    setFeedback(correct);
    update((s) => ({
      ...s,
      attempts: [
        ...s.attempts,
        { id: crypto.randomUUID(), questionId: active.id, correct, at: Date.now() },
      ].slice(-2000),
    }));
  }
  function changeDraft(fn: (d: ExamDraft) => ExamDraft) {
    if (!draft) return;
    update((s) => ({
      ...s,
      drafts: s.drafts.map((d) => (d.id === draft.id ? { ...fn(d), at: Date.now() } : d)),
    }));
  }
  function startExam() {
    const newDraft: ExamDraft = {
      id: crypto.randomUUID(),
      answers: {},
      marked: {},
      gradingVersion: 2,
      choices: {},
      submitted: false,
      at: Date.now(),
      section: 0,
    };
    update((s) => ({ ...s, drafts: [...s.drafts, newDraft].slice(-30) }));
    setExamId(newDraft.id);
  }
  const filters = (
    <div className="student-filters">
      <label>
        Aihe
        <select
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value as Topic | "all");
            setActive(null);
          }}
        >
          <option value="all">Kaikki aiheet</option>
          {topicList.map((t) => (
            <option key={t} value={t}>
              {topics[t]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Vaikeustaso
        <select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(
              e.target.value === "auto" ? "auto" : (Number(e.target.value) as Difficulty),
            );
            setActive(null);
          }}
        >
          <option value="auto">Mukautuva harjoittelu</option>
          {[1, 2, 3, 4].map((d) => (
            <option value={d} key={d}>
              {difficultyLabels[d]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
  const practiceCard = (mistakeOnly = false) => (
    <section className="student-card student-practice">
      {active ? (
        <>
          <span className="student-kicker">
            {topics[active.topic]} · {difficultyLabels[active.difficulty]}
          </span>
          <h2>{active.prompt}</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <label>
              Kirjoita oikea muoto
              <textarea
                rows={3}
                value={answer}
                disabled={feedback !== null}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </label>
            {feedback === null && (
              <button className="student-primary" type="submit" disabled={!answer.trim()}>
                Tarkista vastaus
              </button>
            )}
          </form>
          {feedback !== null && (
            <div
              className={feedback ? "student-feedback good" : "student-feedback retry"}
              role="status"
            >
              <strong>{feedback ? "Oikein!" : "Harjoitellaan vielä."}</strong>
              <p>Hyväksytty vastaus: {active.answers.join(" / ")}</p>
              {!feedback && <TextComparison value={answer} models={active.answers} />}
              <FeedbackExplanation
                detail={practiceFeedback[active.id]}
                diagnosis={!feedback ? diagnoseAnswer(answer, active.answers) : null}
              />
              {!feedback && (
                <button
                  className="student-secondary"
                  onClick={() => {
                    setAnswer("");
                    setFeedback(null);
                  }}
                >
                  Yritä uudelleen
                </button>
              )}
              <button className="student-primary" onClick={() => nextQuestion(mistakeOnly)}>
                Seuraava tehtävä <ArrowRight size={18} />
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <h2>{mistakeOnly ? "Kertaa virheistä" : "Valmis harjoittelemaan?"}</h2>
          <p>
            {mistakeOnly
              ? mistakes.length + " kerrattavaa tehtävää."
              : "Kirjoita vastaukset itse. Saat heti selityksen ja seuraavan harjoituksen."}
          </p>
          <button
            className="student-primary"
            disabled={mistakeOnly && !mistakes.length}
            onClick={() => nextQuestion(mistakeOnly)}
          >
            Aloita harjoittelu
          </button>
        </>
      )}
    </section>
  );
  return (
    <div className="student-app">
      <aside className="student-sidebar">
        <div className="student-brand">
          <span className="student-avatar">S</span>
          <div>
            <strong>Opintopäiväkirja</strong>
            <small>Oma oppimistilasi</small>
          </div>
        </div>
        <nav aria-label="Oppilasnavigaatio">
          {nav.map((n) => (
            <button key={n.id} className={page === n.id ? "selected" : ""} onClick={() => go(n.id)}>
              <n.icon size={20} />
              {n.label}
            </button>
          ))}
        </nav>
        <button onClick={onSignOut} className="student-logout">
          <LogOut size={18} /> Kirjaudu ulos
        </button>
      </aside>
      <main id="main-content" className="student-main">
        <header className="student-header">
          <div>
            <span className="student-kicker">Äidinkieli · 6. luokka</span>
            <h1>
              {page === "home"
                ? "Hei, Sofia!"
                : page === "review"
                  ? "Kertaa"
                  : page === "practice"
                    ? "Harjoittele"
                    : page === "exams"
                      ? "Harjoituskokeet"
                      : page === "mistakes"
                        ? "Virhepankki"
                        : "Osaamiseni"}
            </h1>
          </div>
          <button className="student-sync" onClick={() => void sync()} title="Synkronoi">
            <RefreshCw size={15} />
            {status === "saved"
              ? "Tallennettu"
              : status === "syncing"
                ? "Tallennetaan…"
                : "Paikallinen tallennus"}
          </button>
        </header>
        {signOutError && (
          <div role="alert" className="student-feedback retry">
            {signOutError}
          </div>
        )}
        {!loaded ? (
          <div className="student-card">Ladataan omaa oppimistilaasi…</div>
        ) : page === "home" ? (
          <>
            <section className="student-hero">
              <span className="student-kicker">Uusi opintokokonaisuus</span>
              <h2>Valmistaudu kokeeseen</h2>
              <p>Yhdyssanat, erisnimet ja vuorosanat</p>
              <div className="student-bar">
                <span style={{ width: (solved / questions.length) * 100 + "%" }} />
              </div>
              <p>
                {solved}/{questions.length} harjoitusta osattu
              </p>
              <button className="student-primary" onClick={() => go("practice")}>
                Jatka harjoitteluun <ArrowRight size={18} />
              </button>
            </section>
            <div className="student-grid">
              {[
                {
                  p: "review",
                  name: "Kertausmateriaalit",
                  desc: lessons.length + " aiheosiota",
                  icon: BookOpen,
                },
                {
                  p: "practice",
                  name: "Harjoittele",
                  desc: questions.length + " tehtävää, neljä vaikeustasoa",
                  icon: Pencil,
                },
                {
                  p: "exams",
                  name: "Harjoituskoe",
                  desc: "100 pistettä · 90 min (suositus)",
                  icon: ClipboardCheck,
                },
                {
                  p: "mistakes",
                  name: "Virhepankki",
                  desc: mistakes.length + " kerrattavaa",
                  icon: RefreshCw,
                },
              ].map((card) => (
                <button
                  className="student-card student-card-button"
                  onClick={() => go(card.p as Page)}
                  key={card.p}
                >
                  <card.icon size={27} />
                  <h3>{card.name}</h3>
                  <p>{card.desc}</p>
                  <ArrowRight size={18} />
                </button>
              ))}
            </div>
          </>
        ) : page === "review" ? (
          <>
            <div className="student-filters">
              <label>
                Aihe
                <select value={topic} onChange={(e) => setTopic(e.target.value as Topic | "all")}>
                  <option value="all">Kaikki aiheet</option>
                  {topicList.map((t) => (
                    <option key={t} value={t}>
                      {topics[t]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {lessons
              .filter((l) => topic === "all" || l.topic === topic)
              .map((l) => (
                <article className="student-card" key={l.id}>
                  <span className="student-kicker">{topics[l.topic]}</span>
                  <h2>{l.title}</h2>
                  <p>{l.rule}</p>
                  <ul>
                    {l.examples.map((ex) => (
                      <li key={ex}>{ex}</li>
                    ))}
                  </ul>
                  <p className="student-tip">{l.tip}</p>
                  <button
                    className="student-secondary"
                    disabled={state.reviewed.includes(l.id)}
                    onClick={() =>
                      update((s) => ({ ...s, reviewed: [...new Set([...s.reviewed, l.id])] }))
                    }
                  >
                    {state.reviewed.includes(l.id) ? "Kerrattu ✓" : "Merkitse kerratuksi"}
                  </button>
                </article>
              ))}
          </>
        ) : page === "practice" ? (
          <>
            {filters}
            {practiceCard()}
          </>
        ) : page === "mistakes" ? (
          <>
            {practiceCard(true)}
            <div className="student-card">
              <h2>Kerrattavat tehtävät</h2>
              {mistakes.length ? (
                mistakes.map((q) => (
                  <button
                    key={q.id}
                    className="student-row-button"
                    onClick={() => chooseQuestion(q)}
                  >
                    {q.prompt}
                    <ArrowRight size={18} />
                  </button>
                ))
              ) : (
                <p>Ei vielä kerrattavia virheitä. Hyvä!</p>
              )}
            </div>
          </>
        ) : page === "exams" ? (
          draft ? (
            <section className="student-card student-exam">
              <button className="student-secondary" onClick={() => setExamId(null)}>
                ← Kaikki kokeet
              </button>
              <h2>{exam.title}</h2>
              <p>
                {draft.submitted
                  ? draft.gradingVersion === 2
                    ? "Koe palautettu ja automaattisesti arvioitu. Tutustu virheisiin ja kokeile uudelleen."
                    : "Koe palautettu. Tämä aiemman version koe sisältää itsearvioitavia vastauksia."
                  : examItems.filter((item) => answeredItem(item, draft)).length +
                    "/" +
                    examItems.length +
                    " tehtäväkohtaa vastattu · Tallennetaan automaattisesti"}
              </p>
              {draft.submitted && (
                <div className="student-feedback good">
                  <div className="student-grade-summary">
                    <div>
                      <small>Pisteet</small>
                      <strong>
                        {examScore(draft)}/{examTotal}
                      </strong>
                    </div>
                    <div>
                      <small>Harjoituskokeen arvosana</small>
                      <strong>{practiceGrade(examScore(draft))}</strong>
                    </div>
                  </div>
                  <p>
                    {examScore(draft) >= 25 ? "Hyväksytty" : "Ei vielä läpi"} · Läpäisyraja 25/100
                    pistettä.
                  </p>
                  {draft.gradingVersion !== 2 && (
                    <p>
                      Vanhan kokeen arvosana tarkentuu, kun itsearviointi on valmis.{" "}
                      {examItems.filter((i) => i.rubric && draft.marked[i.id] === undefined).length}{" "}
                      avointa kohtaa vielä arvioitavaksi.
                    </p>
                  )}
                  <details>
                    <summary>Arvosanarajat</summary>
                    <div className="student-grade-bands">
                      {gradeBands.map((band, i) => (
                        <span key={band.grade}>
                          <b>{band.grade}</b>: {band.min}–
                          {(gradeBands[i + 1]?.min ?? examTotal + 1) - 1} p.
                        </span>
                      ))}
                    </div>
                  </details>
                </div>
              )}
              <div className="student-exam-nav">
                {exam.sections.map((s, i) => (
                  <button
                    key={s.title}
                    className={draft.section === i ? "selected" : ""}
                    onClick={() => changeDraft((d) => ({ ...d, section: i }))}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              {(exam.sections[draft.section] ? [exam.sections[draft.section]!] : []).map(
                (section) => (
                  <div key={section.title}>
                    <h2>
                      {section.title} ({section.items.reduce((sum, i) => sum + i.points, 0)} p.)
                    </h2>
                    <p>
                      {draft.gradingVersion === 2 && draft.section === 5
                        ? "Valitse kummankin ilmauksen oikea merkitys tai perusteltu kirjoitusasu."
                        : draft.gradingVersion === 2 && draft.section === 6
                          ? "Korjaa tai säilytä koko virke ja valitse oikea perustelu."
                          : section.instruction}
                    </p>
                    {section.items.map((item, i) => (
                      <div className="student-exam-item" key={item.id}>
                        <label htmlFor={item.id}>
                          <b>
                            {i + 1}. ({item.points} p.)
                          </b>{" "}
                          {item.prompt}
                        </label>
                        {!(draft.gradingVersion === 2 && item.id.startsWith("e6-")) && (
                          <textarea
                            id={item.id}
                            maxLength={12000}
                            rows={item.id === "e8-0" ? 12 : item.rubric ? 4 : 2}
                            value={draft.answers[item.id] ?? ""}
                            readOnly={draft.submitted}
                            onChange={(e) =>
                              changeDraft((d) => ({
                                ...d,
                                answers: { ...d.answers, [item.id]: e.target.value },
                              }))
                            }
                          />
                        )}
                        {draft.gradingVersion === 2 && (
                          <ChoiceInputs
                            item={item}
                            selections={draft.choices?.[item.id] ?? []}
                            disabled={draft.submitted}
                            prefix="exam-"
                            onChange={(selections) =>
                              changeDraft((d) => ({
                                ...d,
                                choices: { ...d.choices, [item.id]: selections },
                              }))
                            }
                          />
                        )}
                        {draft.submitted && (
                          <div className="student-feedback">
                            <strong>
                              {itemScore(item, draft)}/{item.points} p.
                            </strong>
                            {draft.gradingVersion === 2 ? (
                              <>
                                {item.answers && (
                                  <p>Hyväksytty vastaus: {item.answers.join(" / ")}</p>
                                )}
                                <AutomaticExamFeedback
                                  key={draft.id + item.id}
                                  item={item}
                                  value={draft.answers[item.id] ?? ""}
                                  selections={draft.choices?.[item.id] ?? []}
                                />
                                <FeedbackExplanation detail={getExamFeedback(item.id)} />
                                {item.id === "e8-0" && (
                                  <div className="student-model-text">
                                    <strong>Korjattu malliteksti</strong>
                                    <p>{entireTextModel}</p>
                                  </div>
                                )}
                              </>
                            ) : item.answers ? (
                              <>
                                <p>Hyväksytty vastaus: {item.answers.join(" / ")}</p>
                                <FeedbackExplanation
                                  detail={getExamFeedback(item.id)}
                                  diagnosis={diagnoseAnswer(
                                    draft.answers[item.id] ?? "",
                                    item.answers,
                                  )}
                                />
                              </>
                            ) : (
                              <>
                                <p>
                                  Vertaa vastaustasi. Valitse jokainen täyttynyt pisteytysperuste.
                                </p>
                                <FeedbackExplanation detail={getExamFeedback(item.id)} />
                                {item.id === "e8-0" && (
                                  <div className="student-model-text">
                                    <strong>Korjattu malliteksti</strong>
                                    <p>{entireTextModel}</p>
                                  </div>
                                )}
                                {item.rubric?.map((rule, index) => (
                                  <label className="student-check" key={rule}>
                                    <input
                                      type="checkbox"
                                      disabled={!draft.answers[item.id]?.trim()}
                                      checked={(draft.marked[item.id] ?? []).includes(index)}
                                      onChange={(e) =>
                                        changeDraft((d) => ({
                                          ...d,
                                          marked: {
                                            ...d.marked,
                                            [item.id]: e.target.checked
                                              ? [...(d.marked[item.id] ?? []), index]
                                              : (d.marked[item.id] ?? []).filter(
                                                  (n) => n !== index,
                                                ),
                                          },
                                        }))
                                      }
                                    />
                                    {rule}
                                  </label>
                                ))}
                                {draft.marked[item.id] === undefined && (
                                  <button
                                    className="student-secondary"
                                    onClick={() =>
                                      changeDraft((d) => ({
                                        ...d,
                                        marked: { ...d.marked, [item.id]: [] },
                                      }))
                                    }
                                  >
                                    Merkitse arvioiduksi (0 p.)
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ),
              )}
              <div className="student-actions">
                <button
                  className="student-secondary"
                  disabled={draft.section <= 0}
                  onClick={() => changeDraft((d) => ({ ...d, section: d.section - 1 }))}
                >
                  Edellinen
                </button>
                {draft.section < 7 ? (
                  <button
                    className="student-primary"
                    onClick={() => changeDraft((d) => ({ ...d, section: d.section + 1 }))}
                  >
                    Seuraava
                  </button>
                ) : !draft.submitted ? (
                  <button className="student-primary" onClick={() => setConfirmSubmit(true)}>
                    Palauta koe
                  </button>
                ) : (
                  <button className="student-primary" onClick={() => go("progress")}>
                    Katso osaamisesi
                  </button>
                )}
              </div>
              {confirmSubmit && !draft.submitted && (
                <div className="student-feedback" role="status">
                  <strong>Palautetaanko koe?</strong>
                  <p>Vastauksia ei voi enää muuttaa palauttamisen jälkeen.</p>
                  <div className="student-actions">
                    <button className="student-secondary" onClick={() => setConfirmSubmit(false)}>
                      Jatka vastaamista
                    </button>
                    <button
                      className="student-primary"
                      onClick={() => {
                        changeDraft((d) => ({ ...d, submitted: true, section: 0 }));
                        setConfirmSubmit(false);
                      }}
                    >
                      Palauta koe
                    </button>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <>
              <section className="student-hero">
                <h2>{exam.title}</h2>
                <p>
                  100 pistettä · suositusaika 90 minuuttia · 8 tehtäväosiota. Mallivastaukset
                  avautuvat palautuksen jälkeen. Arvosana 4–10, läpäisyraja 25 %.
                </p>
                {incomplete ? (
                  <>
                    <button className="student-primary" onClick={() => setExamId(incomplete.id)}>
                      Jatka keskeneräistä koetta
                    </button>
                    {incomplete.gradingVersion !== 2 && (
                      <>
                        <p>
                          Aiemman version luonnos säilyy. Voit myös aloittaa uuden, automaattisesti
                          arvioitavan kokeen.
                        </p>
                        <button className="student-secondary" onClick={startExam}>
                          Aloita uusi koe
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <button className="student-primary" onClick={startExam}>
                    Aloita koe
                  </button>
                )}
              </section>
              <section className="student-card">
                <h2>Aiemmat kokeet</h2>
                {completed.length ? (
                  completed.map((d) => (
                    <button
                      className="student-row-button"
                      key={d.id}
                      onClick={() => setExamId(d.id)}
                    >
                      {new Date(d.at).toLocaleDateString("fi-FI")} · {examScore(d)}/100 p. ·
                      arvosana {practiceGrade(examScore(d))} <ArrowRight size={18} />
                    </button>
                  ))
                ) : (
                  <p>Ei vielä palautettuja kokeita.</p>
                )}
              </section>
            </>
          )
        ) : (
          <>
            <section className="student-card">
              <h2>Osaaminen aiheittain</h2>
              {topicList.map((t) => {
                const pool = questions.filter((q) => q.topic === t);
                const count = pool.filter((q) => latest.get(q.id)?.correct).length;
                return (
                  <div key={t} className="student-progress-row">
                    <strong>{topics[t]}</strong>
                    <span>
                      {count}/{pool.length} osattu
                    </span>
                    <div className="student-bar">
                      <span style={{ width: (count / pool.length) * 100 + "%" }} />
                    </div>
                  </div>
                );
              })}
              <p>
                Osaaminen perustuu viimeisimpään vastaukseen, ei pelkkään materiaalin lukemiseen.
              </p>
            </section>
            <div className="student-grid">
              <div className="student-card">
                <CheckCircle />
                <h3>
                  {state.reviewed.length}/{lessons.length} kertausosiota
                </h3>
              </div>
              <div className="student-card">
                <ClipboardCheck />
                <h3>{completed.length} palautettua koetta</h3>
              </div>
              <button className="student-card student-card-button" onClick={() => go("mistakes")}>
                <RefreshCw />
                <h3>Virhepankki</h3>
                <p>{mistakes.length} tehtävää</p>
              </button>
            </div>
          </>
        )}
        <footer>
          <span>Oma oppimistila · Sofia</span>
          <button className="student-logout" onClick={onSignOut}>
            Kirjaudu ulos
          </button>
        </footer>
      </main>
      <nav className="student-bottom" aria-label="Mobiilin oppilasnavigaatio">
        {nav.map((n) => (
          <button key={n.id} className={page === n.id ? "selected" : ""} onClick={() => go(n.id)}>
            <n.icon size={21} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
