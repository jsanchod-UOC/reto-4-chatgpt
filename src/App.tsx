
import { useEffect, useState } from "react";

// CASE CONFIGURATION
const CASES = [
  { id: "random", title: "Random" },
  { id: "case-1", title: "Case 1" },
  { id: "case-2", title: "Case 2" },
  { id: "case-3", title: "Case 3" },
];

const STORAGE_KEY = "murdle-classroom-game";

const CHARACTER_IDS = [
  "character_1",
  "character_2",
  "character_3",
  "character_4",
] as const;

type CharacterId = (typeof CHARACTER_IDS)[number];

type GameScreen = "intro" | "summary" | "ready";

interface CaseOption {
  id: string;
  title: string;
}

interface GameState {
  names: string[];
  assignments: Record<CharacterId, string> | null;
  selectedCase: CaseOption | null;
  screen: GameScreen;
}

// FISHER-YATES SHUFFLE
function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// RANDOM CASE
function getRandomCase(): CaseOption {
  const availableCases = CASES.filter(
    (item) => item.id !== "random"
  );

  return availableCases[
    Math.floor(Math.random() * availableCases.length)
  ];
}

// INITIAL STATE
function getSavedGame(): GameState {
  const defaultState: GameState = {
    names: ["", "", "", ""],
    assignments: null,
    selectedCase: null,
    screen: "intro",
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultState;

    const parsed = JSON.parse(saved) as GameState;

    if (
      !Array.isArray(parsed.names) ||
      parsed.names.length !== 4
    ) {
      return defaultState;
    }

    return parsed;
  } catch {
    return defaultState;
  }
}

// MAIN APP
export default function App() {
  const [game, setGame] = useState<GameState>(getSavedGame);

  const [caseChoice, setCaseChoice] = useState("random");
  const [error, setError] = useState("");

  // SAVE GAME
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
  }, [game]);

  // VALIDATION
  const validNames = game.names.map((name) => name.trim());

  const allNamesEntered = validNames.every(
    (name) => name.length > 0
  );

  const namesAreDifferent =
    new Set(
      validNames.map((name) => name.toLowerCase())
    ).size === 4;

  // UPDATE STUDENT NAME
  function updateName(index: number, value: string) {
    const newNames = [...game.names];
    newNames[index] = value;

    setGame((previous) => ({
      ...previous,
      names: newNames,
    }));

    setError("");
  }

  // START GAME
  function startGame() {
    const names = game.names.map((name) => name.trim());

    if (!names.every(Boolean)) {
      setError("Please write all 4 names.");
      return;
    }

    if (
      new Set(names.map((name) => name.toLowerCase())).size !== 4
    ) {
      setError("Please use 4 different names.");
      return;
    }

    const selectedCase =
      caseChoice === "random"
        ? getRandomCase()
        : CASES.find((item) => item.id === caseChoice) ??
          getRandomCase();

    const shuffledNames = shuffle(names);

    const assignments = Object.fromEntries(
      CHARACTER_IDS.map((id, index) => [
        id,
        shuffledNames[index],
      ])
    ) as Record<CharacterId, string>;

    setGame({
      names,
      assignments,
      selectedCase,
      screen: "summary",
    });

    setError("");
  }

  // EDIT NAMES
  function editNames() {
    setGame((previous) => ({
      ...previous,
      screen: "intro",
    }));

    setError("");
  }

  // PLAY GAME
  function playGame() {
    setGame((previous) => ({
      ...previous,
      screen: "ready",
    }));
  }

  return (
    <main className="min-h-screen bg-[#f5f2eb] px-4 py-8 text-slate-800 sm:py-12">
      <div className="mx-auto max-w-2xl">

        {/* HEADER */}
        <header className="mb-10 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#d8d0c1] bg-[#eee9df] text-2xl">
            🔎
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b765d]">
            The Detective Club
          </p>
        </header>

        {/* INTRO SCREEN */}
        {game.screen === "intro" && (
          <section className="rounded-2xl border border-[#e1dbd0] bg-[#fffefa] p-6 shadow-[0_8px_30px_rgba(50,40,25,0.06)] sm:p-10">

            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-[#9a7951]">
                YOUR NEXT MYSTERY
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-[#26364a] sm:text-4xl">
                Solve the Mystery
              </h1>

              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Write the names of the four students in this story.
              </p>

              <div className="mt-4 flex gap-3 rounded-lg border border-[#e8dfcd] bg-[#f8f5ee] p-3 text-sm text-slate-600">
                <span className="text-lg">📌</span>
                <p>
                  The order does not matter. Roles are random in every game.
                </p>
              </div>
            </div>

            {/* STUDENT INPUTS */}
            <div className="space-y-5">
              {game.names.map((name, index) => (
                <div key={index}>
                  <label
                    htmlFor={`student-${index}`}
                    className="mb-2 block text-sm font-semibold text-[#34445a]"
                  >
                    Student {index + 1}
                  </label>

                  <input
                    id={`student-${index}`}
                    type="text"
                    required
                    value={name}
                    placeholder="Name..."
                    onChange={(e) =>
                      updateName(index, e.target.value)
                    }
                    className="w-full rounded-lg border border-[#dcd6cb] bg-white px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-[#354c6b] focus:ring-2 focus:ring-[#354c6b]/15"
                  />
                </div>
              ))}
            </div>

            {/* CASE SELECTOR */}
            <div className="mt-7">
              <label
                htmlFor="case-selector"
                className="mb-2 block text-sm font-semibold text-[#34445a]"
              >
                Choose a case
              </label>

              <select
                id="case-selector"
                value={caseChoice}
                onChange={(e) => setCaseChoice(e.target.value)}
                className="w-full cursor-pointer rounded-lg border border-[#dcd6cb] bg-white px-4 py-3 text-base outline-none focus:border-[#354c6b] focus:ring-2 focus:ring-[#354c6b]/15"
              >
                {CASES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </p>
            )}

            {/* START BUTTON */}
            <button
              type="button"
              onClick={startGame}
              disabled={!allNamesEntered || !namesAreDifferent}
              className="mt-8 w-full rounded-lg bg-[#293d58] px-6 py-4 text-sm font-bold tracking-[0.15em] text-white shadow-sm transition hover:bg-[#1d2e45] focus:outline-none focus:ring-4 focus:ring-[#293d58]/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
            >
              START
            </button>
          </section>
        )}

        {/* SUMMARY SCREEN */}
        {game.screen === "summary" && (
          <section className="rounded-2xl border border-[#e1dbd0] bg-[#fffefa] p-6 shadow-[0_8px_30px_rgba(50,40,25,0.06)] sm:p-10">

            <p className="mb-2 text-sm font-semibold text-[#9a7951]">
              CASE FILE
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#26364a] sm:text-4xl">
              Game Summary
            </h1>

            {/* CASE */}
            <div className="mt-8 rounded-xl border border-[#e5ddcf] bg-[#f8f5ee] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9a7951]">
                Selected case
              </p>

              <p className="mt-2 text-xl font-bold text-[#293d58]">
                Case: {game.selectedCase?.title}
              </p>
            </div>

            {/* CHARACTER LIST */}
            <div className="mt-8">
              <h2 className="mb-4 text-lg font-bold text-[#34445a]">
                Character List
              </h2>

              <div className="overflow-hidden rounded-xl border border-[#e5ddcf]">
                {CHARACTER_IDS.map((id, index) => (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-4 px-4 py-4 ${
                      index % 2 === 0
                        ? "bg-[#f8f5ee]"
                        : "bg-white"
                    }`}
                  >
                    <span className="text-sm font-semibold text-slate-600">
                      Character {index + 1}:
                    </span>

                    <span className="text-right font-bold text-[#293d58]">
                      {game.assignments?.[id]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Check the names before you begin.
            </p>

            {/* ACTION BUTTONS */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={editNames}
                className="flex-1 rounded-lg border border-[#293d58] bg-transparent px-5 py-4 text-sm font-bold tracking-wider text-[#293d58] transition hover:bg-[#f1eee7] focus:outline-none focus:ring-4 focus:ring-[#293d58]/15"
              >
                EDIT NAMES
              </button>

              <button
                type="button"
                onClick={playGame}
                className="flex-1 rounded-lg bg-[#293d58] px-5 py-4 text-sm font-bold tracking-wider text-white transition hover:bg-[#1d2e45] focus:outline-none focus:ring-4 focus:ring-[#293d58]/20"
              >
                PLAY
              </button>
            </div>
          </section>
        )}

        {/* READY SCREEN */}
        {game.screen === "ready" && (
          <section className="rounded-2xl border border-[#e1dbd0] bg-[#fffefa] px-6 py-16 text-center shadow-[0_8px_30px_rgba(50,40,25,0.06)] sm:px-10">

            <div className="mb-6 text-5xl">🕵️</div>

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#9a7951]">
              Case file opened
            </p>

            <h1 className="text-3xl font-bold text-[#26364a]">
              Ready to investigate{" "}
              {game.selectedCase?.title}!
            </h1>

            <p className="mt-4 text-base text-slate-600">
              Your mystery is ready. Good luck, detectives!
            </p>
          </section>
        )}

        {/* FOOTER */}
        <footer className="mt-8 text-center text-xs tracking-wide text-[#9a9488]">
          THE DETECTIVE CLUB · THINK · CHECK · SOLVE
        </footer>

      </div>
    </main>
  );
}
