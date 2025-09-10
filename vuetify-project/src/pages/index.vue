<template>
  <v-container class="py-6">
    <v-row>
      <v-col cols="12" class="d-flex align-center justify-space-between">
        <div>
          <h2 class="text-h5 font-weight-bold">Plan de hoy — {{ today }}</h2>
          <div class="text-body-2 opacity-70">
            MITs ({{ plan.MITs.length }}) + Quick Wins (≤10′) —
            {{ doneCount }}/{{ totalCount }} completadas
          </div>
        </div>
        <div class="d-flex ga-2">
          <v-btn
            @click="revealBacklog"
            :disabled="backlogRevealed || backlogCooldownActive"
            variant="tonal"
          >
            {{
              backlogCooldownActive
                ? "Backlog en enfriamiento"
                : "Mostrar backlog 60 s"
            }}
          </v-btn>
          <v-btn color="error" @click="startPanic">Panic 20′</v-btn>
        </div>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="8">
        <v-card class="mb-4" v-if="plan.MITs.length">
         <div class="d-flex align-center justify-space-between">
           <v-card-title class="text-h6">MITs</v-card-title>
          <v-switch
            v-model="focusMode"
            label="Modo foco (1 MIT a la vez)"
            density="compact"
            inset
            hide-details
            class="mr-2"
          />
         </div>

          <v-divider></v-divider>
          <v-list lines="two">
            <v-list-item v-for="(t, i) in visibleMITs" :key="'mit-' + i">
              <template #prepend>
                <div class="d-flex align-center">
                  <v-checkbox-btn
                    density="compact"
                    :model-value="isDone(t)"
                    @update:model-value="() => toggleDone(t)"
                  />
                  <v-avatar size="28" class="ml-2">{{ i + 1 }}</v-avatar>
                </div>
              </template>
              <v-list-item-title
                :class="doneClass(t)"
                class="font-weight-medium"
                >{{ t.title }}</v-list-item-title
              >
              <v-list-item-subtitle>
                <span v-if="t.meta" :class="doneClass(t)">{{ t.meta }}</span>
                <br />
                <strong>First‑Domino:</strong>
                <span :class="doneClass(t)">{{ t.domino || "—" }}</span>
              </v-list-item-subtitle>
              <template #append>
                <v-btn size="small" variant="text" @click="startNinety(t)"
                  >90 s</v-btn
                >
              </template>
            </v-list-item>
          </v-list>
        </v-card>

        <v-card v-if="plan.quickWins.length">
          <v-card-title class="text-h6">Quick Wins</v-card-title>
          <v-divider></v-divider>
          <v-list>
            <v-list-item v-for="(t, i) in plan.quickWins" :key="'qw-' + i">
              <template #prepend>
                <v-checkbox-btn
                  density="compact"
                  :model-value="isDone(t)"
                  @update:model-value="() => toggleDone(t)"
                />
              </template>
              <v-list-item-title :class="doneClass(t)">{{
                t.title
              }}</v-list-item-title>
              <v-list-item-subtitle :class="doneClass(t)"
                ><strong>First‑Domino:</strong>
                {{ t.domino || "—" }}</v-list-item-subtitle
              >
              <template #append>
                <v-btn size="small" variant="text" @click="startNinety(t)"
                  >90 s</v-btn
                >
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="mb-4" v-if="ninety.active">
          <v-card-title>Bloque 90 s</v-card-title>
          <v-card-text>
            <div class="mb-2">{{ ninety.task?.title }}</div>
            <v-progress-linear
              :model-value="ninety.progress"
              height="10"
            ></v-progress-linear>
            <div class="text-caption mt-1">
              {{ ninety.remaining }} s restantes
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn variant="text" @click="stopNinety">Detener</v-btn>
          </v-card-actions>
        </v-card>

        <v-card v-if="panic.active" color="red-lighten-5">
          <v-card-title>Panic 20′ en curso</v-card-title>
          <v-card-text>
            <div class="mb-2">
              Respira 2′, luego ejecuta el First‑Domino del MIT actual.
            </div>
            <v-progress-linear
              :model-value="panic.progress"
              height="10"
            ></v-progress-linear>
            <div class="text-caption mt-1">
              {{ panic.remaining }} s restantes
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn variant="text" @click="stopPanic">Detener</v-btn>
          </v-card-actions>
        </v-card>

        <v-card v-if="backlogRevealed" class="mt-4">
          <v-card-title>Backlog (vista 60 s)</v-card-title>
          <v-card-text style="max-height: 300px; overflow: auto">
            <v-chip size="small" class="mb-2" variant="tonal"
              >Se ocultará en {{ backlogCountdown }} s</v-chip
            >
            <v-list density="compact">
              <v-list-item v-for="(b, i) in backlog" :key="'b-' + i">
                <v-list-item-title>• {{ b.title }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";

const today = new Date().toISOString().slice(0, 10);
const focusMode = ref(true); // activar/desactivar modo foco
const visibleMITs = computed(() =>
  focusMode.value
    ? plan.value.MITs.filter((t) => !isDone(t)).slice(0, 1) // solo el primer MIT pendiente
    : plan.value.MITs
);

// --- Plan state ---
interface PlanItem {
  title: string;
  domino?: string;
  meta?: string;
}
const plan = ref<{ MITs: PlanItem[]; quickWins: PlanItem[] }>({
  MITs: [],
  quickWins: [],
});

// --- DONE state (localStorage por día) ---
const done = ref<Record<string, boolean>>({});
const doneKey = () => `dayplan:done:${today}`;
const keyFor = (t: PlanItem) => `${today}::${t.title}`;
function loadDone() {
  try {
    const raw = localStorage.getItem(doneKey());
    done.value = raw ? JSON.parse(raw) : {};
  } catch {
    done.value = {};
  }
}
function saveDone() {
  localStorage.setItem(doneKey(), JSON.stringify(done.value));
}
function isDone(t: PlanItem) {
  return !!done.value[keyFor(t)];
}
function toggleDone(t: PlanItem) {
  const k = keyFor(t);
  done.value[k] = !done.value[k];
  saveDone();
}
const doneClass = (t: PlanItem) => (isDone(t) ? "line-through opacity-60" : "");
const doneCount = computed(
  () => [...plan.value.MITs, ...plan.value.quickWins].filter(isDone).length
);
const totalCount = computed(
  () => plan.value.MITs.length + plan.value.quickWins.length
);

// --- 90s block ---
const ninety = ref({
  active: false,
  remaining: 90,
  progress: 0,
  task: null as null | PlanItem,
  timer: 0 as any,
});
function startNinety(t: PlanItem) {
  stopNinety();
  ninety.value = {
    active: true,
    remaining: 90,
    progress: 0,
    task: t,
    timer: 0,
  };
  const start = Date.now();
  ninety.value.timer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - start) / 1000);
    ninety.value.remaining = Math.max(0, 90 - elapsed);
    ninety.value.progress = Math.min(100, (elapsed / 90) * 100);
    if (elapsed >= 90) stopNinety();
  }, 200);
}
function stopNinety() {
  if (ninety.value.timer) {
    clearInterval(ninety.value.timer);
  }
  ninety.value.active = false;
}

// --- Panic 20' ---
const panic = ref({
  active: false,
  remaining: 20 * 60,
  progress: 0,
  timer: 0 as any,
});
function startPanic() {
  stopPanic();
  panic.value = { active: true, remaining: 20 * 60, progress: 0, timer: 0 };
  const start = Date.now();
  panic.value.timer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - start) / 1000);
    panic.value.remaining = Math.max(0, 20 * 60 - elapsed);
    panic.value.progress = Math.min(100, (elapsed / (20 * 60)) * 100);
    if (elapsed >= 20 * 60) stopPanic();
  }, 500);
}
function stopPanic() {
  if (panic.value.timer) {
    clearInterval(panic.value.timer);
  }
  panic.value.active = false;
}

// --- Backlog gated view ---
const backlog = ref<{ title: string }[]>([]);
const backlogRevealed = ref(false);
const backlogCountdown = ref(60);
let backlogTimer: any = 0;
const cooldownMs = 2 * 60 * 60 * 1000; // 2h suave
const backlogCooldownActive = computed(() => {
  const until = Number(localStorage.getItem("backlogCooldownUntil") || 0);
  return Date.now() < until;
});
async function revealBacklog() {
  if (backlogCooldownActive.value) return;
  backlog.value = await fetchInbox();
  backlogRevealed.value = true;
  backlogCountdown.value = 60;
  backlogTimer = setInterval(() => {
    backlogCountdown.value--;
    if (backlogCountdown.value <= 0) {
      clearInterval(backlogTimer);
      backlogRevealed.value = false;
      localStorage.setItem(
        "backlogCooldownUntil",
        String(Date.now() + cooldownMs)
      );
    }
  }, 1000);
}

// --- Load plan md ---
onMounted(async () => {
  loadDone();
  await loadPlan();
});

async function loadPlan() {
  try {
    const res = await fetch(`/plan-${today}.md`, { cache: "no-store" });
    if (!res.ok) return;
    const text = await res.text();
    plan.value = parsePlanMd(text);
  } catch (e) {
    console.warn("No plan file yet");
  }
}

async function fetchInbox() {
  try {
    const res = await fetch("/inbox.md", { cache: "no-store" });
    const text = await res.text();
    const lines = text.split("\n").filter((l) => l.trim().startsWith("- [ ]"));
    const items = lines.map((l) => {
      let s = l.trim();
      s = s.startsWith("- [ ]") ? s.slice(5).trim() : s;
      const title = s.split("@")[0].trim();
      return { title };
    });
    const plannedTitles = new Set(
      [...plan.value.MITs, ...plan.value.quickWins].map((t) => t.title)
    );
    return items.filter((i) => !plannedTitles.has(i.title));
  } catch (e) {
    return [];
  }
}

// normaliza guiones tipográficos (— –) a '-'
const norm = (s: string) => s.replace(/[\u2010-\u2015]/g, "-");

function section(md: string, header: string) {
  const idx = md.indexOf(header);
  if (idx === -1) return "";
  const rest = md.slice(idx + header.length);
  const next = rest.indexOf("\n## ");
  return next === -1 ? rest : rest.slice(0, next);
}

// Parser robusto: agrupa MITs por líneas que empiezan con "N. "
function parsePlanMd(md: string) {
  const res: { MITs: PlanItem[]; quickWins: PlanItem[] } = {
    MITs: [],
    quickWins: [],
  };

  // ----- MITs -----
  let mitRaw = section(md, "## MITs");
  mitRaw = mitRaw.replace(/^\s*\(\d+\)\s*/, ""); // quita el "(3)" después del header
  {
    const lines = mitRaw.split("\n");
    let cur: string[] = [];
    const flush = () => {
      if (!cur.length) return;
      const first = cur[0]?.trim() ?? "";
      let title = first.replace(/^\s*\d+\.\s*/, "").trim();
      const metaLine = cur.find((l) => l.includes("•"));
      const meta = metaLine ? metaLine.split("•").pop()?.trim() : undefined;
      const domLine = cur.find((l) => norm(l).includes("First-Domino:"));
      const domino = domLine
        ? norm(domLine).split("First-Domino:").pop()?.trim()
        : undefined;
      if (title) res.MITs.push({ title, meta, domino });
      cur = [];
    };
    for (const l of lines) {
      if (/^\s*\d+\.\s/.test(l) && cur.length) flush();
      if (l.trim() === "" && cur.length === 0) continue;
      cur.push(l);
    }
    flush();
  }

  // ----- Quick Wins -----
  {
    const qwRaw = section(md, "## Quick Wins");
    const lines = qwRaw.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line.startsWith("- ")) continue;
      const title = line.slice(2).trim();
      let domino: string | undefined;
      const next = lines[i + 1] ? norm(lines[i + 1]) : "";
      if (next.includes("First-Domino:")) {
        domino = next.split("First-Domino:").pop()?.trim();
        i++;
      }
      res.quickWins.push({ title, domino });
    }
  }

  return res;
}
</script>

<style scoped>
.opacity-70 {
  opacity: 0.7;
}
.gap-2,
.ga-2 {
  gap: 0.5rem;
}
.line-through {
  text-decoration: line-through;
}
.text-disabled {
  color: rgba(0, 0, 0, 0.38);
}
</style>
