import { useEffect, useRef, useState } from "react";
import { Lock, Pause, Volume2, VolumeX } from "lucide-react";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  CALIBER_WORD,
  CONTRACTS,
  ENGINES,
  ERA_META,
  LIVERY_SHADE,
  PROFILE_WORD,
  ERA_ORDER,
  FRAMES,
  THEME_NAME,
  WEAPONS,
  WINGS,
  airframeLabel,
  eraGateLabel,
  fitsCaliber,
  getContract,
  getFrame,
  getWeapon,
  unlockLabel,
  type Era,
  type Hardpoint,
} from "./data";
import { draw, paintPreview } from "./draw";
import { beginSortie, createSim, damageLine, enterAttract, forceKillBoss, step, type Sim } from "./sim";
import { createAudio, type AudioBus } from "./audio";
import {
  autofit,
  addonOwned,
  buyAddon,
  clearFresh,
  contractOpen,
  derive,
  eraUnlocked,
  fitAddon,
  fittedAddon,
  listFor,
  loadSave,
  onPersist,
  owns,
  partUnlocked,
  persist,
  sanitize,
  setContract,
  setEra,
  setMount,
  setPart,
  settle,
  selectTerritory,
  upgradeCost,
  upgradeWeapon,
  weaponLevel,
  type Save,
  type SortieResult,
} from "./store";
import { ADDONS, KIND_WORD, MAX_WEAPON_LEVEL, currentRank, nextRank, resolveWeapon, weaponStats } from "./upgrades";
import { FRONTS, TERRITORIES, getTerritory, terrainLabel, threatLabel, warOrders, warStatus } from "./war";
import { loadCloudSave, saveCloudSave } from "./cloud";

const OWNER = "birds-of-prey-owner-v1";

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getBank?: () => number;
      setSteer?: (v: number) => void;
      setKeys?: (codes: string[]) => void;
    };
    __bop?: {
      mode: () => string;
      score: () => number;
      hp: () => number;
      enemies: () => number;
      roster: () => string[];
      boss: () => string;
      killBoss: () => void;
      frameBoss: () => string;
      parts: () => { id: string; kind: string; mount: string; hp: number; max: number }[];
      wound: (mount: string, frac: number) => string;
      output: () => number;
    };
  }
}

type Screen = "title" | "hangar" | "contracts" | "war" | "fly" | "pause" | "debrief";

const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-stencil text-sm tracking-widest uppercase";
const primary = `${btn} bg-brass text-bg hover:opacity-90`;
const quiet = `${btn} border border-line bg-surface text-fg`;

function feel(maneuver: number) {
  if (maneuver >= 1.15) return "Quick";
  if (maneuver >= 0.95) return "Balanced";
  if (maneuver >= 0.8) return "Heavy";
  return "Sluggish";
}

export function BirdsOfPrey() {
  const [save, setSave] = useState<Save>(() => sanitize(null));
  const [screen, setScreen] = useState<Screen>("title");
  const [result, setResult] = useState<SortieResult | null>(null);
  const [live, setLive] = useState("");
  const [book, setBook] = useState<"wait" | "open">("wait");
  const [cloudNote, setCloudNote] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<Sim | null>(null);
  const saveRef = useRef(save);
  const screenRef = useRef(screen);
  const keysRef = useRef(new Set<string>());
  const audioRef = useRef<AudioBus | null>(null);
  const onDebriefRef = useRef<(victory: boolean) => void>(() => {});
  const pendingFly = useRef(false);
  const pendingSource = useRef<"contract" | "war">("contract");
  const cloudReady = useRef(false);
  const cloudTimer = useRef(0);
  const { user, isPending } = useCurrentUserState();
  saveRef.current = save;
  screenRef.current = screen;

  useEffect(() => {
    const loaded = loadSave();
    saveRef.current = loaded;
    setSave(loaded);
    const sim = createSim();
    sim.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sim.ai = loaded.ai;
    sim.muted = loaded.muted;
    simRef.current = sim;
    const audio = createAudio();
    audio.setMuted(loaded.muted);
    audioRef.current = audio;
    sim.audio = audio;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      sim.w = Math.max(1, rect.width);
      sim.h = Math.max(1, rect.height);
      const coarse = window.matchMedia("(pointer: coarse)").matches || rect.width < 760;
      sim.dpr = coarse ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      const nextW = Math.floor(sim.w * sim.dpr);
      const nextH = Math.floor(sim.h * sim.dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const keys = keysRef.current;
    const onDown = (event: KeyboardEvent) => {
      keys.add(event.code);
      if (
        (sim.mode === "fly" || sim.mode === "pause") &&
        (event.code.startsWith("Arrow") || event.code === "Space")
      ) {
        event.preventDefault();
      }
      if (event.code === "Escape") {
        if (sim.mode === "fly") {
          sim.mode = "pause";
          setScreen("pause");
        } else if (sim.mode === "pause") {
          sim.mode = "fly";
          setScreen("fly");
        }
      }
    };
    const onUp = (event: KeyboardEvent) => keys.delete(event.code);
    const onBlur = () => keys.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);

    const qa = import.meta.env.DEV || new URLSearchParams(window.location.search).has("qa");
    if (qa) {
      window.__controlsTest = {
        getYaw: () => sim.player.yaw,
        getSpeed: () => sim.player.speed,
        getBank: () => sim.player.bank,
        setSteer: (v) => {
          sim.probeSteer = v;
        },
        setKeys: (codes) => {
          sim.probeKeys = codes.length ? codes.slice() : null;
        },
      };
    }
    if (import.meta.env.DEV) {
      window.__bop = {
        mode: () => sim.mode,
        score: () => sim.score,
        hp: () => sim.player.hp,
        enemies: () => sim.enemies.length,
        roster: () => sim.enemies.filter((e) => e.alive).map((e) => e.battery ?? e.kind),
        boss: () => sim.bossState,
        killBoss: () => forceKillBoss(sim),
        frameBoss: () => {
          if (sim.mode !== "fly") return sim.bossState;
          if (sim.bossState === "pending") sim.time = sim.contractClock;
          const boss = sim.enemies.find((e) => e.setpiece && e.alive);
          if (boss) {
            boss.x = 0;
            boss.y = sim.rail + sim.h * (boss.setpiece === "fortress" ? 0.06 : 0.12);
            boss.vx = 0;
            boss.vy = 0;
            sim.enemies = sim.enemies.filter((e) => e.setpiece);
            sim.bullets = [];
          }
          sim.banner = null;
          return boss?.setpiece ?? sim.bossState;
        },
        parts: () =>
          (sim.player.parts ?? []).map((part) => ({
            id: part.id,
            kind: part.kind,
            mount: part.mount,
            hp: part.hp,
            max: part.maxHp,
          })),
        wound: (mount: string, frac: number) => {
          for (const part of sim.player.parts ?? []) {
            if (mount !== "*" && part.mount !== mount && part.kind !== mount && part.id !== mount) continue;
            part.hp = Math.max(0, part.maxHp * frac);
            const t = part.maxHp > 0 ? part.hp / part.maxHp : 0;
            part.stage = t <= 0 ? 3 : t < 0.28 ? 2 : t < 0.62 ? 1 : 0;
          }
          if (mount === "hull" || mount === "*") sim.player.hp = Math.max(0, sim.player.maxHp * frac);
          return damageLine(sim);
        },
        output: () => {
          const engines = (sim.player.parts ?? []).filter((part) => part.kind === "engine");
          if (!engines.length) return 1;
          return engines.reduce((sum, part) => sum + (part.maxHp > 0 ? part.hp / part.maxHp : 1), 0) / engines.length;
        },
      };
    }

    if (pendingFly.current) {
      pendingFly.current = false;
      beginSortie(sim, saveRef.current, pendingSource.current);
      setScreen("fly");
    }

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let hudAt = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      try {
        let dt = (now - last) / 1000;
        last = now;
        if (dt > 0.1) dt = 0.1;
        if (dt < 0) dt = 0;
        acc += dt;
        let steps = 0;
        while (acc >= 1 / 60 && steps < 5) {
          step(sim, 1 / 60, keys);
          acc -= 1 / 60;
          steps += 1;
        }
        if (steps === 5) acc = 0;
        if (sim.mode === "debrief" && !sim.acked) {
          sim.acked = true;
          onDebriefRef.current(sim.bossState === "dead");
        }
        if (screenRef.current === "hangar") {
          const preview = previewRef.current;
          if (preview) paintPreview(preview, saveRef.current, sim.time);
        } else {
          draw(canvas, sim);
        }
        if (sim.mode === "fly" && now - hudAt > 500) {
          hudAt = now;
          const line = damageLine(sim);
          setLive(`Score ${Math.floor(sim.score)}. Armor ${Math.max(0, Math.ceil(sim.player.hp))}.${line ? ` ${line}.` : ""}`);
        }
      } catch (err) {
        const msg = err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
        const box = window as Window & { __bopFault?: string };
        if (box.__bopFault !== msg) {
          box.__bopFault = msg;
          console.error(err);
        }
      }
    };
    try {
      draw(canvas, sim);
    } catch (err) {
      const msg = err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
      const box = window as Window & { __bopFault?: string };
      box.__bopFault = msg;
      console.error(err);
    }
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    return onPersist((next) => {
      if (!cloudReady.current) return;
      window.clearTimeout(cloudTimer.current);
      cloudTimer.current = window.setTimeout(() => {
        void saveCloudSave({ data: next }).catch(() => {
          setCloudNote("The book did not leave this device. It will try again on the next change.");
        });
      }, 500);
    });
  }, []);

  useEffect(() => {
    if (isPending || !user) return;
    let cancel = false;
    cloudReady.current = false;
    const id = user.id;
    void (async () => {
      try {
        const remote = await loadCloudSave();
        if (cancel) return;
        const owner = localStorage.getItem(OWNER);
        if (remote) {
          adopt(remote);
        } else if (!owner || owner === id) {
          await saveCloudSave({ data: saveRef.current });
        } else {
          adopt(sanitize(null));
        }
        localStorage.setItem(OWNER, id);
        if (cancel) return;
        cloudReady.current = true;
        setCloudNote("");
        setBook("open");
      } catch {
        if (cancel) return;
        cloudReady.current = false;
        setCloudNote("The book could not be reached. This device will keep the sortie until it can.");
        setBook("open");
      }
    })();
    return () => {
      cancel = true;
      cloudReady.current = false;
      window.clearTimeout(cloudTimer.current);
    };
  }, [isPending, user?.id]);

  function adopt(next: Save) {
    persist(next);
    saveRef.current = next;
    setSave(next);
    const sim = simRef.current;
    if (sim) {
      sim.ai = next.ai;
      sim.muted = next.muted;
    }
    audioRef.current?.setMuted(next.muted);
  }

  onDebriefRef.current = (victory) => {
    const sim = simRef.current;
    const current = saveRef.current;
    if (!sim) return;
    const sortie = settle(current, victory, Math.floor(sim.score), sim.era, sim.contractId, sim.territoryId);
    const next = loadSave();
    saveRef.current = next;
    setSave(next);
    setResult(sortie);
    setScreen("debrief");
  };

  function commit(next: Save) {
    saveRef.current = next;
    setSave(next);
    const sim = simRef.current;
    if (sim) {
      sim.ai = next.ai;
      sim.muted = next.muted;
    }
    audioRef.current?.setMuted(next.muted);
  }

  function fly(current = saveRef.current, source: "contract" | "war" = "contract") {
    audioRef.current?.resume();
    audioRef.current?.setMuted(current.muted);
    const next = clearFresh(current);
    commit(next);
    const sim = simRef.current;
    if (!sim) {
      pendingFly.current = true;
      pendingSource.current = source;
      return;
    }
    beginSortie(sim, next, source);
    setScreen("fly");
  }

  function openHangar() {
    const sim = simRef.current;
    if (sim) enterAttract(sim);
    setScreen("hangar");
  }

  function openContracts() {
    const sim = simRef.current;
    if (sim) enterAttract(sim);
    setScreen("contracts");
  }

  function openWar() {
    const sim = simRef.current;
    if (sim) enterAttract(sim);
    setScreen("war");
  }

  function flyContract(current = saveRef.current) {
    const contract = getContract(current.contract);
    const ready = contract && current.loadout.era !== contract.era ? setEra(current, contract.era) : current;
    fly(ready);
  }

  function backToTitle() {
    const sim = simRef.current;
    if (sim) enterAttract(sim);
    setScreen("title");
  }

  function toggleMute() {
    const next = { ...saveRef.current, muted: !saveRef.current.muted };
    persist(next);
    commit(next);
  }

  const d = derive(save);

  return (
    <div className="fixed inset-0 overflow-hidden bg-bg text-fg">
      <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full touch-none" aria-hidden />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {book === "wait" && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-bg">
          <p className="font-stencil text-sm tracking-widest text-brass">Opening the book</p>
        </div>
      )}

      {screen === "title" && (
        <Title save={save} cloudNote={cloudNote} onWar={openWar} onContracts={openContracts} onHangar={openHangar} onMute={toggleMute} />
      )}
      {screen === "hangar" && (
        <Hangar
          save={save}
          previewRef={previewRef}
          onChange={commit}
          onWar={openWar}
          onContracts={openContracts}
          onBack={backToTitle}
        />
      )}
      {screen === "war" && (
        <WarMap save={save} onChange={commit} onFly={() => fly(saveRef.current, "war")} onHangar={openHangar} onBack={backToTitle} />
      )}
      {screen === "contracts" && (
        <Contracts
          save={save}
          onChange={commit}
          onFly={flyContract}
          onHangar={openHangar}
          onBack={backToTitle}
        />
      )}
      {screen === "fly" && (
        <FlyChrome save={save} onPause={() => {
            const sim = simRef.current;
            if (!sim) return;
            sim.mode = "pause";
            setScreen("pause");
          }}
          onMute={toggleMute}
        />
      )}
      {screen === "pause" && (
        <Overlay>
          <p className="font-stencil text-xs tracking-widest text-brass">Hold</p>
          <h2 className="font-stencil text-4xl tracking-wide">Paused</h2>
          <p className="text-muted">The sight stays caged until you fly.</p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              className={primary}
              onClick={() => {
                const sim = simRef.current;
                if (sim) sim.mode = "fly";
                setScreen("fly");
              }}
            >
              Resume
            </button>
            <button className={quiet} onClick={backToTitle}>
              Abort sortie
            </button>
          </div>
        </Overlay>
      )}
      {screen === "debrief" && result && (
        <Overlay>
          <p className="font-stencil text-xs tracking-widest text-brass">
            {result.victory ? (result.contractBoss ? `${result.bossName || "Objective"} down` : "Paid") : "Return to field"}
          </p>
          <h2 className="font-stencil text-4xl tracking-wide">
            {result.victory ? (result.contractBoss ? "Sortie complete" : result.ground ? "Patrol filled" : "Contract filled") : "Shot down"}
          </h2>
          <p className="text-muted">
            {result.contractName ? `${result.contractName}. ` : ""}
            Score {result.score.toLocaleString()} · Salvage +{result.salvage} · Best {save.best.toLocaleString()}
          </p>
          {result.notes.length > 0 && (
            <ul className="mt-3 space-y-1 text-left text-sm">
              {result.notes.map((note) => (
                <li key={note} className="border-t border-line py-2">
                  {note}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <button className={primary} onClick={() => fly(save, result.ground ? "war" : "contract")}>
              {result.ground ? "Same ground" : "Same contract"}
            </button>
            <button className={quiet} onClick={openWar}>
              War map
            </button>
            <button className={quiet} onClick={openContracts}>
              Contract board
            </button>
            <button className={quiet} onClick={openHangar}>
              Hangar
            </button>
          </div>
        </Overlay>
      )}
      <span className="sr-only">
        {d.frame.name} maneuver {d.maneuver.toFixed(2)}
      </span>
    </div>
  );
}

function Title({
  save,
  cloudNote,
  onWar,
  onContracts,
  onHangar,
  onMute,
}: {
  save: Save;
  cloudNote: string;
  onWar: () => void;
  onContracts: () => void;
  onHangar: () => void;
  onMute: () => void;
}) {
  const ground = getTerritory(save.territory) ?? TERRITORIES[0];
  const mark = save.grounds[ground.id] ?? { patrols: 0, boss: false };
  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-bg via-bg/80 to-transparent" />
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col gap-4 px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 [&_span.font-medium]:block [&_span.font-medium]:max-w-40 [&_span.font-medium]:truncate">
            <UserButton />
          </div>
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line bg-surface text-fg" onClick={onMute} aria-label={save.muted ? "Unmute" : "Mute"}>
            {save.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
        </div>
        <div>
          <p className="font-stencil text-xs tracking-widest text-brass">European theater</p>
          <h1 className="mt-2 font-stencil text-5xl leading-none tracking-wide sm:text-6xl">Birds of Prey</h1>
          <p className="mt-3 max-w-sm text-base leading-relaxed text-muted">
            Pick the airframe, then pick the ground. The book stays with this account.
          </p>
        </div>
        <button className={`${primary} w-full`} onClick={onWar}>
          War map
        </button>
        <div className="flex gap-2">
          <button className={`${quiet} flex-1`} onClick={onHangar}>
            Hangar
          </button>
          <button className={`${quiet} flex-1`} onClick={onContracts}>
            Contracts
          </button>
        </div>
        <p className="text-sm text-muted">
          On the map: {ground.name}. {warStatus(ground, mark)}. Career score {save.total.toLocaleString()}.
          {save.best > 0 ? ` Best ${save.best.toLocaleString()}.` : ""}
          {cloudNote ? ` ${cloudNote}` : ""}
        </p>
      </div>
    </div>
  );
}

function WarMap({
  save,
  onChange,
  onFly,
  onHangar,
  onBack,
}: {
  save: Save;
  onChange: (save: Save) => void;
  onFly: () => void;
  onHangar: () => void;
  onBack: () => void;
}) {
  const selected = getTerritory(save.territory) ?? TERRITORIES[0];
  const mark = save.grounds[selected.id] ?? { patrols: 0, boss: false };
  const orders = warOrders(selected, mark);
  const armed = derive(save).guns.length > 0;
  const flyLabel = !armed
    ? "Mount a gun"
    : orders.boss
      ? `Fly ${selected.bossName}`
      : mark.boss
        ? `Fly ${selected.name}`
        : `Patrol ${mark.patrols + 1} of ${selected.defense}`;

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-bg">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <button className="min-h-11 text-sm text-muted" onClick={onBack}>
          Back
        </button>
        <h2 className="font-stencil text-xl tracking-widest">War map</h2>
        <button className="min-h-11 text-sm text-brass" onClick={onHangar}>
          Hangar
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted">
            Britain to the desert, by way of France, Germany, and the east. A ground is one terrain, or a pair that belongs together. An airfield sends aircraft. Bare ground sends flak. Higher defense means more patrols, and a harder answer, before the objective opens.
          </p>
          {FRONTS.map((front) => (
            <section key={front} className="flex flex-col gap-2">
              <h3 className="font-stencil text-sm tracking-widest text-brass">{front}</h3>
              {TERRITORIES.filter((t) => t.front === front).map((t) => {
                const row = save.grounds[t.id] ?? { patrols: 0, boss: false };
                const on = t.id === selected.id;
                return (
                  <button
                    key={t.id}
                    aria-pressed={on}
                    onClick={() => onChange(selectTerritory(save, t.id))}
                    className={`rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"}`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{t.name}</span>
                      <span className="text-xs tracking-wide text-brass uppercase">{warStatus(t, row)}</span>
                    </span>
                    <span className="mt-1 block text-sm text-muted">{terrainLabel(t)} · defense {t.defense}</span>
                    <span className="mt-1 block text-xs text-muted">{threatLabel(t)} · {t.bossName}</span>
                  </button>
                );
              })}
            </section>
          ))}
        </div>
      </div>
      <div className="border-t border-line bg-surface px-4 py-3">
        <p className="mb-2 text-sm text-muted">
          {selected.blurb} {threatLabel(selected)}.
        </p>
        <button className={`${primary} w-full`} disabled={!armed} onClick={onFly}>
          {flyLabel}
        </button>
      </div>
    </div>
  );
}

function Contracts({
  save,
  onChange,
  onFly,
  onHangar,
  onBack,
}: {
  save: Save;
  onChange: (save: Save) => void;
  onFly: (save: Save) => void;
  onHangar: () => void;
  onBack: () => void;
}) {
  const selected = getContract(save.contract) ?? CONTRACTS[0];
  const [era, setEraTab] = useState<Era>(selected.era);
  const jobs = CONTRACTS.filter((job) => job.era === era);
  const open = contractOpen(save, selected.id);
  const armed = derive(save).guns.length > 0 || selected.era !== save.loadout.era;

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-bg">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <button className="min-h-11 text-sm text-muted" onClick={onBack}>
          Back
        </button>
        <h2 className="font-stencil text-xl tracking-widest">Mercenaries</h2>
        <button className="min-h-11 text-sm text-brass" onClick={onHangar}>
          Hangar
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted">
            Take the job you want. Patrols pay when the clock runs out. Named contracts end on the ace.
            A mismatched era switches the hangar when you launch.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {ERA_ORDER.map((id) => {
              const unlocked = eraUnlocked(save, id);
              const on = era === id;
              return (
                <button
                  key={id}
                  disabled={!unlocked}
                  aria-pressed={on}
                  onClick={() => setEraTab(id)}
                  className={`min-h-11 rounded-md border px-2 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${unlocked ? "" : "opacity-60"}`}
                >
                  <span className="block font-stencil text-sm tracking-wide">{ERA_META[id].label}</span>
                  <span className="block text-xs text-muted">{unlocked ? "Open book" : "Locked"}</span>
                </button>
              );
            })}
          </div>
          {jobs.map((job) => {
            const available = contractOpen(save, job.id);
            const on = save.contract === job.id;
            const paid = save.done.includes(job.id);
            return (
              <button
                key={job.id}
                disabled={!available}
                aria-pressed={on}
                onClick={() => onChange(setContract(save, job.id))}
                className={`rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${available ? "" : "opacity-60"}`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">
                    {!available && <Lock className="mr-1 inline size-3.5" aria-hidden />}
                    {job.name}
                  </span>
                  <span className="text-xs tracking-wide text-brass uppercase">
                    {paid ? "Paid" : job.setpiece ? "Boss" : job.boss ? "Ace" : "Patrol"}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-muted">{available ? job.brief : unlockLabel(job.unlock)}</span>
                <span className="mt-2 block text-xs text-muted">
                  {job.client} · {THEME_NAME[job.theme]} · {job.payoff} salv.
                  {job.boss ? " · boss" : ` · ${job.clock}s`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="border-t border-line bg-surface px-4 py-3">
        <button className={`${primary} w-full`} disabled={!open || !armed} onClick={() => onFly(save)}>
          {!open ? "Locked" : !armed ? "Mount a gun" : `Fly ${selected.name}`}
        </button>
      </div>
    </div>
  );
}

function Hangar({
  save,
  previewRef,
  onChange,
  onWar,
  onContracts,
  onBack,
}: {
  save: Save;
  previewRef: React.RefObject<HTMLCanvasElement | null>;
  onChange: (save: Save) => void;
  onWar: () => void;
  onContracts: () => void;
  onBack: () => void;
}) {
  const d = derive(save);
  const era = save.loadout.era;
  const frame = getFrame(save.loadout.frame);
  const mounted = [...new Set(d.guns.map((g) => g.weapon.id))];
  const canFly = d.guns.length > 0;

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-bg">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <button className="min-h-11 text-sm text-muted" onClick={onBack}>
          Back
        </button>
        <h2 className="font-stencil text-xl tracking-widest">The hangar</h2>
        <p className="min-w-16 text-right text-sm text-brass">{save.salvage} salv.</p>
      </header>
      <div className="hangar min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          <div className="grid grid-cols-3 gap-2">
            {ERA_ORDER.map((id) => {
              const open = eraUnlocked(save, id);
              const on = era === id;
              return (
                <button
                  key={id}
                  disabled={!open}
                  aria-pressed={on}
                  onClick={() => onChange(setEra(save, id))}
                  className={`min-h-11 rounded-md border px-2 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${open ? "" : "opacity-60"}`}
                >
                  <span className="block font-stencil text-sm tracking-wide">{ERA_META[id].label}</span>
                  <span className="block text-xs text-muted">{open ? ERA_META[id].plate : "Locked"}</span>
                </button>
              );
            })}
          </div>
          {!eraUnlocked(save, era) ? null : (
            <p className="text-sm text-muted">{ERA_META[era].look}</p>
          )}
          {ERA_ORDER.filter((id) => !eraUnlocked(save, id)).map((id) => (
            <p key={id} className="text-sm text-muted">
              {ERA_META[id].label}: {eraGateLabel(id)}
            </p>
          ))}

          <canvas ref={previewRef} className="h-40 w-full rounded-md border border-line bg-surface" />

          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Maneuver" value={feel(d.maneuver)} detail={d.maneuver.toFixed(2)} />
            <Stat label="Speed" value={d.speed.toFixed(2)} detail="Airframe" />
            <Stat label="Armor" value={String(d.hp)} detail={frame?.material ?? ""} />
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Fighters carry one hull and one engine. Twin interceptors are a biplane Lightning: a boom hull and a tail
            for each motor, cockpit pod in the middle. Four-engine ships keep the center hull and hang a nacelle on
            every engine, the DH.86 and NC-4 way. Turrets traverse. Fixed guns stay on the nose line. Wings and
            engines still change the planform, the pull, and how hard the pilot banks.
          </p>

          <Picker
            label="Frame"
            items={listFor(FRAMES, era).map((item) => ({
              id: item.id,
              name: item.name,
              detail:
                item.era === "biplane"
                  ? `${airframeLabel(item)} · ${PROFILE_WORD[item.profile ?? "classic"]} · ${LIVERY_SHADE[item.livery]}`
                  : `${airframeLabel(item)} · ${item.size}`,
              unlock: item.unlock,
              fresh: save.fresh.includes(item.id),
            }))}
            selected={save.loadout.frame}
            save={save}
            onPick={(id) => onChange(setPart(save, "frame", id))}
          />
          <Picker
            label="Wings"
            items={listFor(WINGS, era).map((item) => ({
              id: item.id,
              name: item.name,
              detail: item.blurb,
              unlock: item.unlock,
              fresh: save.fresh.includes(item.id),
            }))}
            selected={save.loadout.wings}
            save={save}
            onPick={(id) => onChange(setPart(save, "wings", id))}
          />
          <Picker
            label="Engine"
            items={listFor(ENGINES, era).map((item) => ({
              id: item.id,
              name: item.name,
              detail: item.blurb,
              unlock: item.unlock,
              fresh: save.fresh.includes(item.id),
            }))}
            selected={save.loadout.engine}
            save={save}
            onPick={(id) => onChange(setPart(save, "engine", id))}
          />

          <div className="flex items-center justify-between">
            <h3 className="font-stencil tracking-widest">Hardpoints</h3>
            <button className="min-h-11 text-sm text-brass" onClick={() => onChange(autofit(save))}>
              Auto-fit
            </button>
          </div>
          {frame?.hardpoints.map((hp) => (
            <HardpointRow key={hp.id} hp={hp} era={era} save={save} onChange={onChange} />
          ))}

          <h3 className="font-stencil tracking-widest">Armory</h3>
          <Armory save={save} era={era} mounted={mounted} onChange={onChange} />
        </div>
      </div>
      <div className="border-t border-line bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-3xl gap-2">
          <button className={`${primary} flex-1`} disabled={!canFly} onClick={onWar}>
            {canFly ? "War map" : "Mount a gun"}
          </button>
          <button className={`${quiet} flex-1`} disabled={!canFly} onClick={onContracts}>
            Contracts
          </button>
        </div>
      </div>
    </div>
  );
}

function Armory({
  save,
  era,
  mounted,
  onChange,
}: {
  save: Save;
  era: Era;
  mounted: string[];
  onChange: (save: Save) => void;
}) {
  const owned = listFor(WEAPONS, era).filter((weapon) => owns(save, weapon.id) && partUnlocked(save, weapon.unlock));
  const locked = listFor(WEAPONS, era).length - owned.length;
  const [held, setHeld] = useState<string | null>(mounted[0] ?? null);
  const pick = owned.some((weapon) => weapon.id === held) ? held : (mounted[0] ?? owned[0]?.id ?? null);
  const weapon = pick ? getWeapon(pick) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-muted">
        Ranks stack on the gun you already own. One fitting sits on it, and that fitting is a trade. Salvage from
        contracts pays the shop.
      </p>
      {owned.length === 0 ? (
        <p className="text-sm text-muted">No guns issued for this era yet.</p>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {owned.map((item) => {
            const on = item.id === pick;
            const level = weaponLevel(save, item.id);
            return (
              <button
                key={item.id}
                aria-pressed={on}
                onClick={() => setHeld(item.id)}
                className={`w-36 shrink-0 rounded-md border px-3 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"}`}
              >
                <span className="block text-sm">{item.name}</span>
                <span className="block text-xs text-muted">
                  Mk {level + 1}
                  {mounted.includes(item.id) ? " · mounted" : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {weapon && <WeaponCard save={save} weaponId={weapon.id} onWing={mounted.includes(weapon.id)} onChange={onChange} />}
      {locked > 0 && (
        <p className="text-sm text-muted">
          {locked} more {locked === 1 ? "gun is" : "guns are"} still in the crate.
        </p>
      )}
    </div>
  );
}

function WeaponCard({
  save,
  weaponId,
  onWing,
  onChange,
}: {
  save: Save;
  weaponId: string;
  onWing: boolean;
  onChange: (save: Save) => void;
}) {
  const weapon = getWeapon(weaponId);
  if (!weapon) return null;
  const level = weaponLevel(save, weaponId);
  const fitted = fittedAddon(save, weaponId);
  const live = resolveWeapon(weapon, level, fitted);
  const rank = currentRank(weapon.kind, level);
  const upcoming = nextRank(weapon.kind, level);
  const cost = upgradeCost(level);
  const topped = level >= MAX_WEAPON_LEVEL;
  const addons = ADDONS[weapon.kind];

  return (
    <div className="rounded-md border border-line bg-surface px-3 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{weapon.name}</p>
          <p className="text-sm text-muted">
            {KIND_WORD[weapon.kind]} · Mk {level + 1} {rank.name}
            {onWing ? " · mounted" : ""}
          </p>
          <p className="mt-1 text-sm">{weaponStats(live)}</p>
          <p className="text-sm text-muted">{rank.line}</p>
          {upcoming && <p className="mt-1 text-sm text-muted">Next, {upcoming.name}. {upcoming.line}</p>}
        </div>
        <button
          className={`${quiet} shrink-0 disabled:opacity-50`}
          disabled={topped || save.salvage < cost}
          onClick={() => onChange(upgradeWeapon(save, weaponId))}
        >
          {topped ? "Topped" : `Raise ${cost}`}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          aria-pressed={fitted == null}
          onClick={() => onChange(fitAddon(save, weaponId, null))}
          className={`min-h-11 rounded-md border px-3 py-2 text-left text-sm ${fitted == null ? "border-brass bg-surface-2" : "border-line bg-bg"}`}
        >
          Bare
        </button>
        {addons.map((addon) => {
          const owned = addonOwned(save, weaponId, addon.id);
          const on = fitted === addon.id;
          const afford = save.salvage >= addon.cost;
          return (
            <button
              key={addon.id}
              aria-pressed={on}
              disabled={!owned && !afford}
              onClick={() => onChange(owned ? fitAddon(save, weaponId, addon.id) : buyAddon(save, weaponId, addon.id))}
              className={`min-h-11 max-w-full rounded-md border px-3 py-2 text-left disabled:opacity-50 ${on ? "border-brass bg-surface-2" : "border-line bg-bg"}`}
            >
              <span className="block text-sm">
                {addon.name}
                {on ? " · fitted" : owned ? " · owned" : ` · ${addon.cost}`}
              </span>
              <span className="block text-xs text-muted">{addon.line}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-md border border-line bg-surface px-2 py-2">
      <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
      <p className="font-stencil text-lg">{value}</p>
      <p className="truncate text-xs text-muted">{detail}</p>
    </div>
  );
}

function Picker({
  label,
  items,
  selected,
  save,
  onPick,
}: {
  label: string;
  items: { id: string; name: string; detail: string; unlock: Save extends never ? never : import("./data").Unlock; fresh: boolean }[];
  selected: string;
  save: Save;
  onPick: (id: string) => void;
}) {
  return (
    <section>
      <h3 className="mb-2 font-stencil tracking-widest">{label}</h3>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {items.map((item) => {
          const open = owns(save, item.id) && partUnlocked(save, item.unlock);
          const on = selected === item.id;
          return (
            <button
              key={item.id}
              disabled={!open}
              aria-pressed={on}
              onClick={() => onPick(item.id)}
              className={`w-40 shrink-0 rounded-md border px-3 py-3 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${open ? "" : "opacity-60"}`}
            >
              <span className="flex items-center gap-1 font-medium">
                {!open && <Lock className="size-3.5" aria-hidden />}
                {item.name}
                {item.fresh && open ? <span className="text-xs text-brass">New</span> : null}
              </span>
              <span className="mt-1 block text-xs text-muted">{open ? item.detail : unlockLabel(item.unlock)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function HardpointRow({
  hp,
  era,
  save,
  onChange,
}: {
  hp: Hardpoint;
  era: Era;
  save: Save;
  onChange: (save: Save) => void;
}) {
  const current = save.loadout.mounts[hp.id] ?? null;
  const options = listFor(WEAPONS, era);
  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between">
        <h4 className="font-medium">{hp.name}</h4>
        <span className="text-xs tracking-wide text-muted uppercase">
          {CALIBER_WORD[hp.max]} max{hp.id === "dorsal" ? " · side to rear" : hp.role === "turret" ? " · traverses" : ""}
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          aria-pressed={current == null}
          onClick={() => onChange(setMount(save, hp.id, null))}
          className={`shrink-0 rounded-md border px-3 py-2 text-left text-sm ${current == null ? "border-brass bg-surface-2" : "border-line bg-surface"}`}
        >
          Empty
        </button>
        {options.map((weapon) => {
          const owned = owns(save, weapon.id) && partUnlocked(save, weapon.unlock);
          const fit = fitsCaliber(weapon.caliber, hp.max);
          const on = current === weapon.id;
          return (
            <button
              key={weapon.id}
              disabled={!owned || !fit}
              aria-pressed={on}
              onClick={() => onChange(setMount(save, hp.id, weapon.id))}
              className={`w-36 shrink-0 rounded-md border px-3 py-2 text-left ${on ? "border-brass bg-surface-2" : "border-line bg-surface"} ${owned && fit ? "" : "opacity-50"}`}
            >
              <span className="block text-sm">{weapon.name}</span>
              <span className="block text-xs text-muted">
                {!fit ? `Needs ${weapon.caliber}` : !owned ? unlockLabel(weapon.unlock) : weapon.blurb}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function FlyChrome({
  save,
  onPause,
  onMute,
}: {
  save: Save;
  onPause: () => void;
  onMute: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-end gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <button className="pointer-events-auto grid h-11 w-11 place-items-center rounded-md border border-line bg-surface/90 text-fg" onClick={onMute} aria-label={save.muted ? "Unmute" : "Mute"}>
        {save.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
      </button>
      <button className="pointer-events-auto grid h-11 w-11 place-items-center rounded-md border border-line bg-surface/90 text-fg" onClick={onPause} aria-label="Pause">
        <Pause className="size-5" />
      </button>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex items-end justify-center bg-bg/55 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface px-5 py-5 text-center">{children}</div>
    </div>
  );
}
