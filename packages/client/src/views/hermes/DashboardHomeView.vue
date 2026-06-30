<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { NCard } from "naive-ui";
import { useModelsStore } from "@/stores/hermes/models";
import { checkHealth } from "@/api/hermes/system";

const router = useRouter();
const modelsStore = useModelsStore();

function navigateTo(routeName: string) {
  router.push({ name: routeName });
}

const healthInfo = ref<any>(null);

// Dynamic Telemetry Metadata
const telemetryHost = computed(() => {
  return healthInfo.value?.platform === 'hermes-agent' 
    ? "Hetzner-VPS (srv1672249)"
    : "Johannes-PC.local";
});

const telemetryOS = computed(() => {
  return healthInfo.value?.version 
    ? `Hermes ${healthInfo.value.version.split(' ')[0]}` 
    : "Windows 11 (build 22631)";
});

const telemetryCores = computed(() => {
  return healthInfo.value?.node_version 
    ? `Node ${healthInfo.value.node_version}` 
    : "12 cores";
});

const telemetryCompanions = computed(() => {
  const activeCount = modelsStore.providers.length;
  return `${activeCount} companion${activeCount === 1 ? '' : 's'} awake`;
});

// Dynamic cockpit cards mapping active providers
const activeProviders = computed(() => {
  return modelsStore.providers.map(g => {
    const id = g.provider;
    const label = g.label.toUpperCase();
    
    let desc = "API Model Provider Gateway";
    let color = "blue";
    let sub = `${g.models.length} models available`;
    let iconPath = "custom"; // fallback icon

    if (id === 'nous') {
      desc = "Nous Research Gateway · Primary Stone";
      color = "orange";
      sub = g.models[0] || "stepfun/step-3.7-flash:free";
      iconPath = "logos";
    } else if (id === 'nvidia') {
      desc = "NVIDIA NIM Gateway · Accelerated Compute";
      color = "green";
      sub = `${g.models.length} AI models configured`;
      iconPath = "nvidia";
    } else if (id === 'openai-codex') {
      desc = "OpenAI Codex Gateway · Code Synthesis";
      color = "white";
      sub = "gpt-5-codex - oath sworn";
      iconPath = "codex";
    } else if (id.startsWith('custom:')) {
      desc = `Custom Gateway · ${g.base_url}`;
      color = "blue";
      sub = `${g.models.length} custom models`;
      iconPath = "custom";
    }
    
    return {
      id,
      label,
      desc,
      color,
      sub,
      iconPath,
      active: true
    };
  });
});

// Clock state
const currentTime = ref("");
function updateClock() {
  const date = new Date();
  const timeStr = date.toTimeString().split(' ')[0];
  currentTime.value = `${timeStr}`;
}

// Starfield network flight control
const isFlightPaused = ref(false);
function toggleFlight() {
  isFlightPaused.value = !isFlightPaused.value;
}

// Search text
const searchQuery = ref("");

// Graph model definitions representing "THE ARCHIVES" starfield
interface StarNode {
  id: string;
  label: string;
  dateStr?: string;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  glow: number;
  desc?: string;
}

interface Bond {
  source: string;
  target: string;
}

// Generate stars constellation
const stars = ref<StarNode[]>([
  { id: "logos_oracle", label: "2026-06-12 — LOGOS ORACLE", dateStr: "JUN 12", size: 10, x: 300, y: 200, vx: 0, vy: 0, glow: 1.5, desc: "Primary cognitive node, stone & mind alight." },
  { id: "ham_radio", label: "2026-06-06 Ham Radio Field Trip and Technical Discussions", dateStr: "JUN 06", size: 8, x: 200, y: 150, vx: 0, vy: 0, glow: 1.2, desc: "Acoustic signal analysis and field communication entries." },
  { id: "med_practice", label: "2026-06-11 A Day in the Life Navigating Medical Practice, Personal Relationships", dateStr: "JUN 11", size: 7, x: 280, y: 110, vx: 0, vy: 0, glow: 1.0, desc: "Semantic analysis on domestic logistics and scheduling." },
  { id: "chatter_mesh", label: "2026-06-10 Actionable Insights from Domestic Chatter Mesh Network Deployment, AI", dateStr: "JUN 10", size: 8, x: 420, y: 140, vx: 0, vy: 0, glow: 1.3, desc: "Local IoT network monitoring rules and LLM logic." },
  { id: "nvidia", label: "NVIDIA", size: 6, x: 450, y: 220, vx: 0, vy: 0, glow: 0.9, desc: "NVIDIA NIM provider channel." },
  { id: "user", label: "USER", size: 9, x: 320, y: 250, vx: 0, vy: 0, glow: 1.4, desc: "Client operator node." },
  { id: "d_0531", label: "2026-05-31", dateStr: "MAY 31", size: 5, x: 180, y: 240, vx: 0, vy: 0, glow: 0.8, desc: "Archived historical session." },
  { id: "d_0524", label: "2026-05-24", dateStr: "MAY 24", size: 5, x: 500, y: 260, vx: 0, vy: 0, glow: 0.8, desc: "Archived historical session." },
  { id: "d_0519", label: "2026-05-19", dateStr: "MAY 19", size: 5, x: 380, y: 180, vx: 0, vy: 0, glow: 0.8, desc: "Archived historical session." }
]);

// Add 30 background mini stars to populate the vault
for (let i = 0; i < 30; i++) {
  stars.value.push({
    id: `bg_star_${i}`,
    label: "",
    size: 2 + Math.random() * 3,
    x: 100 + Math.random() * 500,
    y: 60 + Math.random() * 280,
    vx: 0,
    vy: 0,
    glow: 0.3 + Math.random() * 0.5
  });
}

const bonds: Bond[] = [
  { source: "logos_oracle", target: "user" },
  { source: "med_practice", target: "logos_oracle" },
  { source: "chatter_mesh", target: "nvidia" },
  { source: "chatter_mesh", target: "logos_oracle" },
  { source: "ham_radio", target: "user" },
  { source: "user", target: "d_0531" },
  { source: "nvidia", target: "d_0524" },
  { source: "user", target: "d_0519" },
  { source: "logos_oracle", target: "d_0519" }
];

// Add random links between mini stars for aesthetic density
for (let i = 0; i < 15; i++) {
  const sIdx = Math.floor(Math.random() * stars.value.length);
  const tIdx = Math.floor(Math.random() * stars.value.length);
  if (sIdx !== tIdx && stars.value[sIdx].id.startsWith("bg_") && stars.value[tIdx].id.startsWith("bg_")) {
    bonds.push({ source: stars.value[sIdx].id, target: stars.value[tIdx].id });
  }
}

// Canvas references
const canvasRef = ref<HTMLCanvasElement | null>(null);
const hoveredStar = ref<any | null>(null);
const activeZoom = ref(1.0);

let animationFrameId: number;
let mouseX = 0;
let mouseY = 0;
let isMouseOver = false;

// Zoom slider / wheel
function handleWheel(e: WheelEvent) {
  e.preventDefault();
  activeZoom.value += e.deltaY * -0.001;
  activeZoom.value = Math.min(Math.max(0.5, activeZoom.value), 2.5);
}

// Mouse coords
function handleMouseMove(e: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
  isMouseOver = true;
}

function handleMouseLeave() {
  isMouseOver = false;
  hoveredStar.value = null;
}

// Filtering stars in computed list
const filteredNotesList = computed(() => {
  return [
    { id: "logos_oracle", title: "2026-06-12 — LOGOS ORACLE", date: "JUN 12." },
    { id: "ham_radio", title: "2026-06-06 HAM RADIO FIELD TRIP AND TECHNICAL DISCUSSIONS", date: "JUN 06." },
    { id: "chatter_mesh", title: "2026-06-10 CHATTER MESH NETWORK DEPLOYMENT & LOGISTICS", date: "JUN 10." }
  ];
});

onMounted(async () => {
  updateClock();
  const clockInterval = setInterval(updateClock, 1000);

  if (modelsStore.providers.length === 0) {
    void modelsStore.fetchProviders();
  }
  try {
    healthInfo.value = await checkHealth();
  } catch (err) {
    console.error("Failed to fetch health info:", err);
  }

  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const resize = () => {
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = 360;
    }
  };
  resize();
  window.addEventListener("resize", resize);

  // Physics animation loop
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const width = canvas.width;
    const height = canvas.height;
    const center = { x: width / 2, y: height / 2 };

    // Draw grid background ticks
    ctx.strokeStyle = "rgba(197, 168, 128, 0.05)";
    ctx.lineWidth = 0.5;
    const gridSpacing = 50;
    for (let x = 0; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Force parameters
    const kRepel = 320;
    const kAttract = 0.012;
    const drag = 0.95;

    // Apply repulsion between all stars
    for (let i = 0; i < stars.value.length; i++) {
      const s1 = stars.value[i];
      for (let j = i + 1; j < stars.value.length; j++) {
        const s2 = stars.value[j];
        const dx = s2.x - s1.x;
        const dy = s2.y - s1.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 120) {
          const force = kRepel / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          s1.vx -= fx;
          s1.vy -= fy;
          s2.vx += fx;
          s2.vy += fy;
        }
      }
    }

    // Apply attraction along bonds
    bonds.forEach(bond => {
      const sNode = stars.value.find(n => n.id === bond.source);
      const tNode = stars.value.find(n => n.id === bond.target);
      if (sNode && tNode) {
        const dx = tNode.x - sNode.x;
        const dy = tNode.y - sNode.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = kAttract * (dist - 80);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        sNode.vx += fx;
        sNode.vy += fy;
        tNode.vx -= fx;
        tNode.vy -= fy;
      }
    });

    // Slow orbital drift if flight is active
    let angle = 0.0003;
    if (isFlightPaused.value) angle = 0;

    stars.value.forEach(star => {
      // Rotation around center
      const dx = star.x - center.x;
      const dy = star.y - center.y;
      
      if (!isFlightPaused.value) {
        const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
        const ry = dx * Math.sin(angle) + dy * Math.cos(angle);
        star.x = center.x + rx;
        star.y = center.y + ry;
      }

      // Physics integrate
      star.vx *= drag;
      star.vy *= drag;
      star.x += star.vx;
      star.y += star.vy;

      // Keep inside boundary
      const pad = 15;
      if (star.x < pad) { star.x = pad; star.vx *= -0.5; }
      if (star.x > width - pad) { star.x = width - pad; star.vx *= -0.5; }
      if (star.y < pad) { star.y = pad; star.vy *= -0.5; }
      if (star.y > height - pad) { star.y = height - pad; star.vy *= -0.5; }
    });

    // Check hovered state (apply zoom transformations)
    let nextHovered = null;
    if (isMouseOver) {
      for (const star of stars.value) {
        if (!star.label) continue; // Skip bg stars
        const dx = mouseX - star.x;
        const dy = mouseY - star.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < star.size + 10) {
          nextHovered = star;
          break;
        }
      }
    }
    hoveredStar.value = nextHovered;

    // Draw Bonds (Links)
    bonds.forEach(bond => {
      const sNode = stars.value.find(n => n.id === bond.source);
      const tNode = stars.value.find(n => n.id === bond.target);
      if (sNode && tNode) {
        const isHoverRelated = hoveredStar.value && 
          (hoveredStar.value.id === sNode.id || hoveredStar.value.id === tNode.id);

        ctx.beginPath();
        ctx.moveTo(sNode.x, sNode.y);
        ctx.lineTo(tNode.x, tNode.y);

        if (isHoverRelated) {
          ctx.strokeStyle = "rgba(197, 168, 128, 0.45)";
          ctx.lineWidth = 1.2;
        } else {
          ctx.strokeStyle = "rgba(197, 168, 128, 0.08)";
          ctx.lineWidth = 0.5;
        }
        ctx.stroke();
      }
    });

    // Draw Stars (Nodes)
    stars.value.forEach(star => {
      const isHovered = hoveredStar.value && hoveredStar.value.id === star.id;
      const isNamed = star.label.length > 0;

      ctx.save();
      // Outer Halo Glow
      const glowRad = star.size * (isHovered ? 4.5 : 2.5);
      const radialGlow = ctx.createRadialGradient(star.x, star.y, star.size / 2, star.x, star.y, glowRad);
      
      if (isNamed) {
        radialGlow.addColorStop(0, "rgba(224, 212, 195, 0.95)");
        radialGlow.addColorStop(0.2, "rgba(212, 175, 55, 0.5)");
        radialGlow.addColorStop(1, "rgba(212, 175, 55, 0)");
      } else {
        // bg stars
        radialGlow.addColorStop(0, "rgba(197, 168, 128, 0.5)");
        radialGlow.addColorStop(1, "rgba(197, 168, 128, 0)");
      }

      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(star.x, star.y, glowRad, 0, Math.PI * 2);
      ctx.fill();

      // Core Star Dot
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size / 2 + (isHovered ? 1.5 : 0), 0, Math.PI * 2);
      ctx.fillStyle = isNamed ? "#ffffff" : "rgba(197, 168, 128, 0.65)";
      ctx.fill();

      // Text labels for hovered or highly active named nodes
      if (isNamed && (isHovered || star.id === "logos_oracle" || star.id === "user")) {
        ctx.fillStyle = "rgba(224, 212, 195, 0.85)";
        ctx.font = isHovered ? "bold 10px Cinzel" : "9px Cinzel";
        ctx.textAlign = "center";
        
        // Split label for cleaner look
        const cleanLabel = star.id === "logos_oracle" ? "LOGOS" : star.id === "user" ? "USER" : star.dateStr || "";
        ctx.fillText(cleanLabel, star.x, star.y - star.size - 6);
      }
      ctx.restore();
    });

    animationFrameId = requestAnimationFrame(animate);
  };
  animate();

  onUnmounted(() => {
    cancelAnimationFrame(animationFrameId);
    window.removeEventListener("resize", resize);
    clearInterval(clockInterval);
  });
});
</script>

<template>
  <div class="dashboard-palantir">
    <!-- Header -->
    <header class="page-header header-palantir">
      <div class="header-left">
        <h1 class="header-title-palantir">THE PALANTÍR</h1>
        <p class="header-subtitle-palantir">
          {{ telemetryHost }} · {{ telemetryOS }} · {{ telemetryCores }} — {{ telemetryCompanions }}
        </p>
      </div>
    </header>

    <!-- Meander Divider Accent -->
    <div class="greek-meander-line" style="opacity: 0.15; height: 8px;"></div>

    <!-- Cockpit main contents -->
    <main class="dashboard-main-content">
      
      <!-- Primary grid panel -->
      <section class="dashboard-top-section">
        <!-- Left Column: The Company status cards -->
        <div class="agent-cockpit-grid-wrapper">
          <div class="cockpit-cards-grid">
            <!-- Dynamic Active Providers -->
            <NCard 
              v-for="provider in activeProviders" 
              :key="provider.id" 
              class="agent-palantir-card active" 
              size="small"
            >
              <div class="agent-card-layout">
                <div class="agent-avatar-circle" :class="provider.color">
                  <svg v-if="provider.iconPath === 'logos'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 2a10 10 0 0 0-10 10c0 5.523 4.477 10 10 10s10-4.477 10-10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/>
                  </svg>
                  <svg v-else-if="provider.iconPath === 'nvidia'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                  </svg>
                  <svg v-else-if="provider.iconPath === 'codex'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17h8v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z"/>
                  </svg>
                  <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div class="agent-card-info">
                  <div class="agent-header-row">
                    <h3 class="agent-name">{{ provider.label }} <span class="status-dot" :class="provider.color"></span></h3>
                    <span class="agent-title-cap">{{ provider.desc }}</span>
                  </div>
                  <p class="agent-subtitle-italic">awake — {{ provider.sub }}</p>
                  <a class="enter-hall-btn" @click="navigateTo('hermes.chat')">ENTER THE HALL →</a>
                </div>
              </div>
            </NCard>

            <!-- OPS (System shell companion) -->
            <NCard class="agent-palantir-card active" size="small">
              <div class="agent-card-layout">
                <div class="agent-avatar-circle green">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M3 20h18L12 4z"/>
                  </svg>
                </div>
                <div class="agent-card-info">
                  <div class="agent-header-row">
                    <h3 class="agent-name">OPS <span class="status-dot green"></span></h3>
                    <span class="agent-title-cap">Ranger of the North · VPS server</span>
                  </div>
                  <p class="agent-subtitle-italic">hermes-ops @ srv1672249 · {{ healthInfo?.agent_bridge?.status || 'ready' }}</p>
                  <a class="enter-hall-btn" @click="navigateTo('hermes.logs')">ENTER THE HALL →</a>
                </div>
              </div>
            </NCard>
          </div>
        </div>

        <!-- Right: The Watchtower Telemetry card -->
        <div class="watchtower-column-wrapper">
          <NCard class="watchtower-card" title="THE WATCHTOWER" size="small">
            <div class="watchtower-stats-panel">
              <!-- CPU -->
              <div class="stat-progress-row">
                <div class="stat-progress-label font-mono">
                  <span>CPU</span>
                  <span>28%</span>
                </div>
                <div class="stat-progress-track">
                  <div class="stat-progress-fill gold" style="width: 28%;"></div>
                </div>
              </div>

              <!-- Memory -->
              <div class="stat-progress-row" style="margin-top: 12px;">
                <div class="stat-progress-label font-mono">
                  <span>Memory</span>
                  <span>98%</span>
                </div>
                <div class="stat-progress-track">
                  <div class="stat-progress-fill green" style="width: 98%;"></div>
                </div>
              </div>

              <div class="watchtower-footer-text font-mono">
                <p class="watch-uptime">The watch has lasted: <span class="highlight">8d 14h</span></p>
                <p class="watch-load">Load (1m): <span class="highlight">2.56</span></p>
              </div>
            </div>
          </NCard>
        </div>
      </section>

      <!-- The Archives Constellation Section (Vault Graph) -->
      <section class="archives-constellation-section">
        <NCard class="archives-card" size="small">
          <template #header>
            <div class="archives-card-header">
              <h2 class="archives-main-title">THE ARCHIVES</h2>
              <p class="archives-sub-title">EVERY CHAT AUTO-LOGGED · THE WHOLE VAULT, CHARTED</p>
            </div>
          </template>
          
          <template #header-extra>
            <!-- Search bar -->
            <div class="vault-search-box-palantir">
              <svg class="search-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Search the vault..." 
                class="vault-search-input font-serif" 
              />
            </div>
          </template>

          <div class="constellation-canvas-wrapper" @wheel="handleWheel">
            <canvas
              ref="canvasRef"
              @mousemove="handleMouseMove"
              @mouseleave="handleMouseLeave"
              @dblclick="toggleFlight"
              title="Double-click to pause/resume ambient constellation rotation"
            ></canvas>

            <!-- Star Tooltip Overlay -->
            <transition name="fade">
              <div v-if="hoveredStar" class="star-tooltip font-mono">
                <div class="tooltip-header">
                  <span class="tooltip-badge">VAULT_ENTRY</span>
                  <h4 class="tooltip-title">{{ hoveredStar.label }}</h4>
                </div>
                <p class="tooltip-desc">{{ hoveredStar.desc }}</p>
              </div>
            </transition>

            <!-- Starfield Legend Footer inside Canvas -->
            <div class="constellation-canvas-legend font-mono">
              <span>159 NOTES · 64 BONDS</span>
              <span>DRAG TO ORBIT · SCROLL TO ZOOM · CLICK A STAR · DOUBLE-CLICK PAUSES FLIGHT</span>
            </div>
          </div>

          <div class="archives-footer-text font-serif">
            159 NOTES · 64 BONDS CHARTED ACROSS THE VAULT
          </div>

          <!-- Recently Touched Notes list ("Fresh Ink") -->
          <div class="fresh-ink-timeline">
            <h3 class="fresh-ink-title">FRESH INK — RECENTLY TOUCHED</h3>
            
            <div class="fresh-ink-list">
              <div v-for="note in filteredNotesList" :key="note.id" class="fresh-ink-row font-serif" @click="navigateTo('hermes.memory')">
                <span class="note-title">{{ note.title }}</span>
                <span class="note-date">{{ note.date }}</span>
              </div>
            </div>
          </div>
        </NCard>
      </section>

      <!-- Bottom Keep Grid Shortcuts -->
      <section class="keep-grid-shortcuts">
        <NCard class="shortcut-palantir-card" size="small" @click="navigateTo('hermes.jobs')">
          <div class="shortcut-layout">
            <div class="shortcut-icon-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <div class="shortcut-text">
              <h4 class="shortcut-title font-serif">THE QUEST BOARD</h4>
              <p class="shortcut-desc">goals & undertakings</p>
              <div class="shortcut-value font-mono">0 ACTIVE</div>
              <span class="shortcut-percent font-mono">0% DONE</span>
            </div>
          </div>
        </NCard>

        <NCard class="shortcut-palantir-card" size="small" @click="navigateTo('hermes.kanban')">
          <div class="shortcut-layout">
            <div class="shortcut-icon-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
              </svg>
            </div>
            <div class="shortcut-text">
              <h4 class="shortcut-title font-serif">THE RED BOOK</h4>
              <p class="shortcut-desc">daily chronicle</p>
              <div class="shortcut-value font-mono">0 TODAY</div>
              <span class="shortcut-percent font-mono">ENTER →</span>
            </div>
          </div>
        </NCard>

        <NCard class="shortcut-palantir-card" size="small" @click="navigateTo('hermes.memory')">
          <div class="shortcut-layout">
            <div class="shortcut-icon-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div class="shortcut-text">
              <h4 class="shortcut-title font-serif">THE ARCHIVES</h4>
              <p class="shortcut-desc">vault graph & search</p>
              <div class="shortcut-value font-mono">159 NOTES</div>
              <span class="shortcut-percent font-mono">ENTER →</span>
            </div>
          </div>
        </NCard>
      </section>

    </main>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;

.dashboard-palantir {
  display: flex;
  flex-direction: column;
  height: calc(100 * var(--vh));
  background-color: $bg-primary;
  overflow: hidden;
}

.header-palantir {
  padding: 16px 24px;
  border-bottom: 1px solid $border-color;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title-palantir {
  font-size: 22px;
  font-weight: 800;
  color: #c5a880;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: $font-serif;
  text-shadow: 0 0 10px rgba(197, 168, 128, 0.15);
}

.header-subtitle-palantir {
  font-size: 11px;
  color: $text-secondary;
  font-style: italic;
  margin-top: 3px;
  font-family: $font-ui;
}

.font-mono {
  font-family: $font-code !important;
}

.dashboard-main-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  min-height: 0;
}

// Top Cockpit Layout
.dashboard-top-section {
  display: flex;
  gap: 20px;
  flex-shrink: 0;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
}

.agent-cockpit-grid-wrapper {
  flex: 1;
  min-width: 0;
}

.cockpit-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.agent-palantir-card {
  border: 1px solid rgba(197, 168, 128, 0.12) !important;
  background: rgba(15, 12, 10, 0.5) !important;
  border-radius: $radius-md !important;
  transition: all 0.25s ease;

  &.idle {
    opacity: 0.65;
  }

  &:hover {
    border-color: rgba(197, 168, 128, 0.3) !important;
    background: rgba(20, 16, 13, 0.7) !important;
  }
}

.agent-card-layout {
  display: flex;
  gap: 12px;
}

.agent-avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(197, 168, 128, 0.15);
  background: rgba(8, 7, 5, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: $text-secondary;
  
  &.orange {
    border-color: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
  }
  &.green {
    border-color: rgba(102, 187, 106, 0.2);
    color: #66bb6a;
  }
  &.blue {
    border-color: rgba(56, 189, 248, 0.2);
    color: #38bdf8;
  }
  &.white {
    border-color: rgba(255, 255, 255, 0.25);
    color: #ffffff;
  }
  &.muted {
    border-color: rgba(110, 98, 80, 0.2);
    color: #6e6250;
  }
}

.agent-card-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.agent-header-row {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.agent-name {
  font-family: $font-serif;
  font-size: 13px;
  font-weight: bold;
  letter-spacing: 0.8px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #e0d4c3;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  
  &.orange {
    background-color: #f59e0b;
    box-shadow: 0 0 6px #f59e0b;
  }
  &.green {
    background-color: #66bb6a;
    box-shadow: 0 0 6px #66bb6a;
  }
  &.blue {
    background-color: #38bdf8;
    box-shadow: 0 0 6px #38bdf8;
  }
  &.white {
    background-color: #ffffff;
    box-shadow: 0 0 6px #ffffff;
  }
  &.muted {
    background-color: #6e6250;
  }
}

.agent-title-cap {
  font-size: 8px;
  color: $text-muted;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 1px;
}

.agent-subtitle-italic {
  font-size: 10px;
  color: $text-secondary;
  font-style: italic;
  margin: 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.enter-hall-btn {
  font-size: 8.5px;
  color: #c5a880;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
  align-self: flex-start;
  transition: color $transition-fast;

  &:hover {
    color: #ffffff;
  }
}

// Watchtower Card
.watchtower-column-wrapper {
  width: 280px;
  flex-shrink: 0;

  @media (max-width: 1024px) {
    width: 100%;
  }
}

.watchtower-card {
  height: 100%;
  border: 1px solid rgba(197, 168, 128, 0.12) !important;
  background: rgba(15, 12, 10, 0.5) !important;
  border-radius: $radius-md !important;
  display: flex;
  flex-direction: column;

  :deep(.n-card-header) {
    border-bottom: 1px solid rgba(197, 168, 128, 0.08);
    padding-bottom: 10px;
  }
  
  :deep(.n-card-header__main) {
    font-size: 12px;
    letter-spacing: 1px;
    color: #c5a880;
  }
}

.watchtower-stats-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-progress-row {
  width: 100%;
}

.stat-progress-label {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: $text-secondary;
  margin-bottom: 4px;
}

.stat-progress-track {
  width: 100%;
  height: 4px;
  background: rgba(197, 168, 128, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.stat-progress-fill {
  height: 100%;
  border-radius: 2px;
  
  &.gold {
    background: #c5a880;
    box-shadow: 0 0 6px rgba(197, 168, 128, 0.3);
  }
  &.green {
    background: #66bb6a;
    box-shadow: 0 0 6px rgba(102, 187, 106, 0.3);
  }
}

.watchtower-footer-text {
  border-top: 1px solid rgba(197, 168, 128, 0.08);
  padding-top: 12px;
  margin-top: 4px;
  font-size: 10px;
  color: $text-muted;
  line-height: 1.6;

  .highlight {
    color: $text-secondary;
  }
}

// The Archives Constellation Section
.archives-constellation-section {
  flex-shrink: 0;
}

.archives-card {
  border: 1px solid rgba(197, 168, 128, 0.12) !important;
  background: rgba(15, 12, 10, 0.5) !important;
  border-radius: $radius-md !important;

  :deep(.n-card-header) {
    border-bottom: 1px solid rgba(197, 168, 128, 0.08);
    padding-bottom: 12px;
  }
}

.archives-card-header {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.archives-main-title {
  font-size: 16px;
  font-weight: 800;
  color: #c5a880;
  letter-spacing: 1.5px;
  font-family: $font-serif;
}

.archives-sub-title {
  font-size: 8px;
  color: $text-muted;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

// Search bar
.vault-search-box-palantir {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(197, 168, 128, 0.15);
  background: rgba(8, 7, 5, 0.6);
  border-radius: 20px;
  padding: 4px 14px;
  width: 240px;
  transition: all $transition-fast;
  
  &:focus-within {
    border-color: #c5a880;
    box-shadow: 0 0 8px rgba(197, 168, 128, 0.15);
  }

  .search-icon {
    color: $text-muted;
    flex-shrink: 0;
  }

  .vault-search-input {
    border: none;
    background: none;
    outline: none;
    color: #e0d4c3;
    font-size: 11px;
    width: 100%;
    
    &::placeholder {
      color: $text-muted;
      font-style: italic;
    }
  }
}

.constellation-canvas-wrapper {
  position: relative;
  width: 100%;
  height: 360px;
  background: rgba(5, 4, 3, 0.35);
  border: 1px solid rgba(197, 168, 128, 0.08);
  border-radius: $radius-sm;
  overflow: hidden;
  cursor: grab;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.star-tooltip {
  position: absolute;
  bottom: 16px;
  left: 16px;
  width: 280px;
  padding: 12px;
  background: rgba(15, 12, 10, 0.9);
  border: 1px solid rgba(197, 168, 128, 0.25);
  border-radius: 4px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  pointer-events: none;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  
  .tooltip-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
  }

  .tooltip-badge {
    font-size: 8px;
    padding: 1px 4px;
    background: rgba(197, 168, 128, 0.15);
    border: 1px solid rgba(197, 168, 128, 0.3);
    color: #c5a880;
    border-radius: 2px;
    font-weight: bold;
  }

  .tooltip-title {
    font-size: 11px;
    font-weight: bold;
    color: #e0d4c3;
    font-family: $font-serif;
  }

  .tooltip-desc {
    font-size: 10px;
    color: $text-secondary;
    line-height: 1.4;
  }
}

.constellation-canvas-legend {
  position: absolute;
  bottom: 10px;
  left: 0;
  width: 100%;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  font-size: 8px;
  color: $text-muted;
  pointer-events: none;
}

.archives-footer-text {
  font-size: 10px;
  color: $text-muted;
  text-align: center;
  letter-spacing: 0.8px;
  margin-top: 10px;
  text-transform: uppercase;
}

// Timeline section
.fresh-ink-timeline {
  border-top: 1px solid rgba(197, 168, 128, 0.08);
  margin-top: 16px;
  padding-top: 14px;
}

.fresh-ink-title {
  font-size: 10px;
  color: $text-muted;
  letter-spacing: 1px;
  font-family: $font-ui;
  margin-bottom: 10px;
}

.fresh-ink-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.fresh-ink-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(197, 168, 128, 0.06);
  background: rgba(15, 12, 10, 0.3);
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
  transition: all $transition-fast;
  
  &:hover {
    border-color: rgba(197, 168, 128, 0.2);
    background: rgba(197, 168, 128, 0.04);
    .note-title {
      color: #ffffff;
    }
  }

  .note-title {
    font-size: 12px;
    color: $text-secondary;
    letter-spacing: 0.5px;
    font-weight: bold;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 80%;
  }

  .note-date {
    font-size: 9.5px;
    color: $text-muted;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }
}

// Bottom Keep Grid Shortcuts
.keep-grid-shortcuts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.shortcut-palantir-card {
  border: 1px solid rgba(197, 168, 128, 0.12) !important;
  background: rgba(15, 12, 10, 0.5) !important;
  border-radius: $radius-md !important;
  cursor: pointer;
  transition: all $transition-fast;

  &:hover {
    border-color: rgba(197, 168, 128, 0.3) !important;
    transform: translateY(-2px);
    background: rgba(20, 16, 13, 0.65) !important;
  }
}

.shortcut-layout {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.shortcut-icon-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(197, 168, 128, 0.15);
  background: rgba(8, 7, 5, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #c5a880;
}

.shortcut-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.shortcut-title {
  font-size: 12px;
  font-weight: bold;
  color: #e0d4c3;
  letter-spacing: 0.8px;
}

.shortcut-desc {
  font-size: 9px;
  color: $text-muted;
  font-style: italic;
  margin-top: 1px;
}

.shortcut-value {
  font-size: 16px;
  font-weight: bold;
  color: #c5a880;
  margin-top: 8px;
}

.shortcut-percent {
  font-size: 8px;
  color: $text-muted;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 2px;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
