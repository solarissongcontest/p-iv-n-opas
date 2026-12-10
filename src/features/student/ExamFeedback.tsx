import { useState } from "react";
import type { ExamItem } from "./content";
import { autoCriteria, choicesByItem, compareText, rewriteModels } from "./grading";
import { correctAnswer } from "./answer";

export function TextComparison({ value, models }: { value: string; models: string[] }) {
  if (!models.length || !value.trim() || correctAnswer(value, models)) return null;
  const { parts, truncated } = compareText(value, models);
  return (
    <div className="student-comparison">
      <strong>Vertaa omaa vastaustasi malliin</strong>
      <p className="student-compare-legend">
        <del>Poista tai muuta</del> · <ins>Lisää tai korvaa</ins>
      </p>
      <p className="student-compared-text">
        {parts.map((part, i) =>
          part.kind === "same" ? (
            <span key={i}>{part.text}</span>
          ) : part.kind === "removed" ? (
            <del key={i}>{part.text}</del>
          ) : (
            <ins key={i}>{part.text}</ins>
          ),
        )}
      </p>
      {truncated && <p>Vertailu näyttää vastauksen ensimmäiset 4 000 merkkiä.</p>}
    </div>
  );
}

export function ChoiceInputs({
  item,
  selections,
  onChange,
  disabled = false,
  prefix,
}: {
  item: ExamItem;
  selections: number[];
  onChange: (selected: number[]) => void;
  disabled?: boolean;
  prefix: string;
}) {
  const questions = choicesByItem[item.id] ?? [];
  return questions.map((question, index) => (
    <fieldset className="student-choice" key={index}>
      <legend>{question.label}</legend>
      {question.options.map((option, i) => (
        <label key={i}>
          <input
            type="radio"
            name={prefix + item.id + "-" + index}
            checked={selections[index] === i}
            disabled={disabled}
            onChange={() => {
              const next = Array.from({ length: questions.length }, (_, j) => selections[j] ?? -1);
              next[index] = i;
              onChange(next);
            }}
          />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  ));
}

const shortRetry: Record<number, { prompt: string; models: string[] }> = {
  0: { prompt: "Viimeviikolla", models: ["Viime viikolla"] },
  1: {
    prompt: "Etelä suomeen — kirjoita alueen nimi yhdysmerkillä.",
    models: ["Etelä-Suomeen", "etelä-suomeen"],
  },
  2: { prompt: "etelä-suomeen — korjaa isot alkukirjaimet.", models: ["Etelä-Suomeen"] },
  3: { prompt: "kokoajan", models: ["koko ajan"] },
  4: { prompt: "englannin kielisen", models: ["englanninkielisen"] },
  5: { prompt: "matkaoppaan?”, kysyi isä.", models: ["matkaoppaan?” kysyi isä."] },
  6: { prompt: "Emma vastasi, ”Mutta minulla", models: ["Emma vastasi, ”mutta minulla"] },
  7: {
    prompt: "”Se riittää”, Isä avasi auton oven.",
    models: ["”Se riittää.” Isä avasi auton oven."],
  },
  8: { prompt: "Harry Potter-kirjaa", models: ["Harry Potter -kirjaa"] },
};

function ShortRetry({ index }: { index: number }) {
  const configuration = shortRetry[index];
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  if (!configuration) return null;
  const correct = correctAnswer(value, configuration.models);
  return (
    <div className="student-retry">
      <label>
        Korjaa: {configuration.prompt}
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setChecked(false);
          }}
        />
      </label>
      <button
        className="student-secondary"
        disabled={!value.trim()}
        onClick={() => setChecked(true)}
      >
        Tarkista katkelma
      </button>
      {checked && (
        <p role="status">
          {correct
            ? "Oikein! Hyvin korjattu."
            : "Vielä korjattavaa. Oikea muoto: " + configuration.models[0]}
        </p>
      )}
    </div>
  );
}

export function AutomaticExamFeedback({
  item,
  value,
  selections = [],
}: {
  item: ExamItem;
  value: string;
  selections?: number[];
}) {
  const criteria = autoCriteria(item, value, selections);
  const models = rewriteModels(item);
  const [retry, setRetry] = useState(false);
  const [retryText, setRetryText] = useState("");
  const [retryChoices, setRetryChoices] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const wrong = criteria.filter((c) => !c.passed).length;
  const retryResult = checked ? autoCriteria(item, retryText, retryChoices) : [];
  return (
    <>
      {models.length > 0 && <TextComparison value={value} models={models} />}
      <div className="student-criteria">
        {criteria.map((c, i) => (
          <div
            className={"student-criterion " + (c.passed ? "criterion-pass" : "criterion-miss")}
            key={i}
          >
            <strong>
              {c.passed ? "✓ 1/1 p." : "✗ 0/1 p."} · {c.label}
            </strong>
            <p>{c.why}</p>
            {!c.passed && (
              <p>
                <b>Oikea muoto tai perustelu:</b> {c.model}
              </p>
            )}
            {retry && item.id === "e8-0" && !c.passed && i < 9 && <ShortRetry index={i} />}
          </div>
        ))}
      </div>
      {wrong > 0 && (
        <button className="student-secondary" onClick={() => setRetry(!retry)}>
          {retry ? "Sulje uudelleenharjoittelu" : "Harjoittele virheelliset kohdat uudelleen"}
        </button>
      )}
      {retry && (
        <div className="student-retry">
          <strong>Uusi harjoitusyritys – alkuperäinen koetulos säilyy</strong>
          {item.id === "e8-0" && (
            <p>
              Voit korjata yllä olevat yksittäiset katkelmat tai yrittää koko tekstiä uudelleen.
            </p>
          )}
          {!item.id.startsWith("e6-") && (
            <label>
              Kirjoita korjattu vastaus
              <textarea
                rows={item.id === "e8-0" ? 9 : 3}
                maxLength={12000}
                value={retryText}
                onChange={(e) => {
                  setRetryText(e.target.value);
                  setChecked(false);
                }}
              />
            </label>
          )}
          <ChoiceInputs
            item={item}
            selections={retryChoices}
            prefix="retry-"
            onChange={(v) => {
              setRetryChoices(v);
              setChecked(false);
            }}
          />
          <button
            className="student-primary"
            onClick={() => setChecked(true)}
            disabled={!retryText.trim() && !retryChoices.some((v) => v >= 0)}
          >
            Tarkista uusi yritys
          </button>
          {checked && (
            <div role="status" className="student-retry-result">
              <strong>
                Uusi yritys: {retryResult.filter((c) => c.passed).length}/{criteria.length} p.
              </strong>
              {retryResult.map((c, i) => (
                <p key={i}>
                  {c.passed ? "✓ " : "✗ "}
                  {c.label}
                  {!c.passed ? " — " + c.why : ""}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
