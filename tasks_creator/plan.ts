// plan.ts  —  npx ts-node plan.ts
import fs from "fs";
import path from "path";

type Task = {
  title: string;
  est: number;             // minutos
  impact: number;          // 0-10
  dread: number;           // 0-10
  deadline?: Date;
  context: string[];
  firstDomino?: string;
};

const INBOX = path.resolve("inbox.md");

const parseLine = (line: string): Task | null => {
  if (!line.trim().startsWith("- [ ]")) return null;
  const title = line.replace(/^- \[ \]\s*/, "").replace(/@[\s\S]*$/, "").trim();
  const get = (key: string, def?: string) =>
    (line.match(new RegExp(`@${key}:([^@]+)`))?.[1] || def)?.trim();
  const est = Number(get("est", "15")) || 15;
  const impact = Number(get("impact", "5")) || 5;
  const dread = Number(get("dread", "3")) || 3;
  const ddlRaw = get("deadline");
  const deadline = ddlRaw ? new Date(ddlRaw) : undefined;
  const context = (get("context", "") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const firstDomino = get("domino");
  return { title, est, impact, dread, deadline, context, firstDomino };
};

const daysTo = (d?: Date) => {
  if (!d) return Infinity;
  const now = new Date();
  return Math.max(0, (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

const score = (t: Task) => {
  const urgency = 1 / (daysTo(t.deadline) + 1);
  const quick = t.est <= 10 ? 1 : 0;
  return 0.5 * t.impact + 0.3 * urgency * 10 + 0.4 * t.dread + 0.2 * quick;
};

const ensureDomino = (t: Task): Task => {
  if (t.firstDomino) return t;
  // Heurística simple según contexto
  if (t.context.includes("coding")) {
    return { ...t, firstDomino: "Abrir editor, crear test mínimo que falle" };
  }
  if (t.context.includes("admin")) {
    return { ...t, firstDomino: "Abrir correo y redactar borrador de 2 líneas" };
  }
  return { ...t, firstDomino: "1 min: escribir 'qué es DONE' en una línea" };
};

const pickPlan = (tasks: Task[]) => {
  const sorted = tasks.slice().sort((a, b) => score(b) - score(a));
  const quickWins = sorted.filter((t) => t.est <= 10).slice(0, 2);
  const highImpact = sorted
    .filter((t) => t.est > 10)
    .slice(0, 5)
    .sort((a, b) => b.impact - a.impact);

  // MITs: 2 de alto impacto + 1 “dread bajo tiempo”
  const dreadShort = sorted
    .filter((t) => t.est <= 25)
    .sort((a, b) => b.dread - a.dread)[0];

  const MITs: Task[] = [];
  if (highImpact[0]) MITs.push(highImpact[0]);
  if (highImpact[1]) MITs.push(highImpact[1]);
  if (dreadShort && !MITs.find((m) => m.title === dreadShort.title)) {
    MITs.push(dreadShort);
  }
  // Rellena si falta
  while (MITs.length < 3 && sorted[MITs.length]) MITs.push(sorted[MITs.length]);

  return {
    MITs: MITs.map(ensureDomino),
    quickWins: quickWins.map(ensureDomino),
  };
};

const run = () => {
  const raw = fs.readFileSync(INBOX, "utf8");
  const tasks = raw
    .split("\n")
    .map(parseLine)
    .filter((t): t is Task => !!t);

  if (!tasks.length) {
    console.log("Inbox vacío. Escribe tareas en - [ ] formato con @metadatos.");
    process.exit(0);
  }

  const plan = pickPlan(tasks);
  const today = new Date().toISOString().slice(0, 10);
  const out = [
    `# Plan ${today}`,
    "## MITs (3)",
    ...plan.MITs.map(
      (t, i) =>
        `${i + 1}. ${t.title}  \n   • ${t.est}′ · impact:${t.impact} · dread:${t.dread}${
          t.deadline ? ` · ddl:${t.deadline.toLocaleString()}` : ""
        }  \n   → First-Domino: ${t.firstDomino}`
    ),
    "",
    "## Quick Wins (≤10′)",
    ...plan.quickWins.map(
      (t) =>
        `- ${t.title}  \n   → First-Domino: ${t.firstDomino}`
    ),
    "",
    "## Bloques sugeridos",
    "- 09:00 MIT #1 (30–60′)",
    "- 10:30 Quick Win + MIT #2 (10′ + 30–60′)",
    "- 14:00 MIT #3 (30–60′)",
    "- 16:00 Quick Win (≤10′) + limpieza de inbox (10′)",
    "",
    "_Panic Button_: si te atoras, pausa 20′ y ejecuta solo el First-Domino del MIT actual.",
  ].join("\n");

  const outfile = `plan-${today}.md`;
  fs.writeFileSync(outfile, out, "utf8");
  console.log(`Plan generado → ${outfile}`);
};

run();
