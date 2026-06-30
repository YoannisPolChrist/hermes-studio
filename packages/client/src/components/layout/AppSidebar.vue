<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { NButton, NModal, useMessage } from "naive-ui";
import { useAppStore } from "@/stores/hermes/app";
import { useModelsStore } from "@/stores/hermes/models";
import { usePersistentRecord } from '@/composables/usePersistentRecord';
import RouteLinkItem from '@/components/common/RouteLinkItem.vue';
import ModelSelector from "@/components/layout/ModelSelector.vue";
import ProfileSelector from "@/components/layout/ProfileSelector.vue";
import LanguageSwitch from "@/components/layout/LanguageSwitch.vue";
import ThemeSwitch from "@/components/layout/ThemeSwitch.vue";
import VersionManagementModal from "@/components/layout/VersionManagementModal.vue";
import { changelog } from "@/data/changelog";
import { getStoredUsername } from "@/api/client";

const { t } = useI18n();
const message = useMessage();
const route = useRoute();
const appStore = useAppStore();
const modelsStore = useModelsStore();

const selectedKey = computed(() => {
  return route.name as string;
});

const currentUsername = computed(() => getStoredUsername());

const isDesktopShell = computed(() =>
  (window as typeof window & { hermesDesktop?: { isDesktop?: boolean } }).hermesDesktop?.isDesktop === true,
);

const showChangelog = ref(false);
const showVersionManagement = ref(false);

const { record: collapsedGroups, persist: persistCollapsedGroups } = usePersistentRecord('hermes.sidebar.collapsedGroups');

function toggleGroup(key: string) {
  collapsedGroups[key] = !collapsedGroups[key];
  persistCollapsedGroups();
}

function isGroupCollapsed(key: string) {
  return !!collapsedGroups[key];
}

function handleSidebarClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target?.closest(".route-link-item")) {
    return;
  }
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches) {
    appStore.closeSidebar();
  }
}

async function handleUpdate() {
  const ok = await appStore.doUpdate();
  if (ok) {
    message.success(t('sidebar.updateSuccess'), { duration: 5000 });
  } else {
    message.error(t('sidebar.updateFailed'));
  }
}

function handleReloadClient() {
  appStore.reloadClient();
}

function handleLogout() {
  localStorage.clear();
  window.location.reload();
}

function openChangelog() {
  showChangelog.value = true;
}

function openVersionManagement() {
  showVersionManagement.value = true;
}

// Live Digital Clock
const currentTime = ref("");
function updateClock() {
  const date = new Date();
  const timeStr = date.toTimeString().split(' ')[0];
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const dayNum = date.getDate();
  currentTime.value = `${timeStr} / ${dayName}. ${monthName} ${dayNum}`;
}

let clockInterval: ReturnType<typeof setInterval>;
onMounted(async () => {
  updateClock();
  clockInterval = setInterval(updateClock, 1000);
  if (modelsStore.providers.length === 0) {
    await modelsStore.fetchProviders();
  }
});
onUnmounted(() => {
  clearInterval(clockInterval);
});

// Navigation Items in Keep (The main components)
const keepItems = [
  { 
    name: 'hermes.dashboard', 
    label: 'THE PALANTÍR', 
    desc: 'overview & telemetry', 
    iconPath: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' 
  },
  { 
    name: 'hermes.jobs', 
    label: 'THE QUEST BOARD', 
    desc: 'goals & undertakings', 
    iconPath: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' 
  },
  { 
    name: 'hermes.kanban', 
    label: 'THE RED BOOK', 
    desc: 'daily entries & kanban', 
    iconPath: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-3H6.5a2.5 2.5 0 0 0-2.5 2.5z' 
  },
  { 
    name: 'hermes.memory', 
    label: 'THE ARCHIVES', 
    desc: 'vault graph & search', 
    iconPath: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' 
  }
];

// Active Agents list in Company
const companyItems = computed(() => {
  const items = modelsStore.providers.map(g => {
    const id = g.provider;
    const label = g.label.toUpperCase();
    
    let desc = "API Model Provider";
    let color = "blue";

    if (id === 'nous') {
      desc = "Voice of the Seeing Stone";
      color = "orange";
    } else if (id === 'nvidia') {
      desc = "Accelerated NIM Node";
      color = "green";
    } else if (id === 'openai-codex') {
      desc = "Keeper of the White Tree";
      color = "white";
    } else if (id.startsWith('custom:')) {
      desc = "Custom Agent Gateway";
      color = "blue";
    }

    return { id, label, desc, color, active: true };
  });

  items.push({
    id: 'ops',
    label: 'OPS',
    desc: 'Ranger of the North',
    color: 'green',
    active: true
  });

  return items;
});
</script>

<template>
  <aside class="sidebar" :class="{ open: appStore.sidebarOpen, collapsed: appStore.sidebarCollapsed }" @click="handleSidebarClick">
    <!-- Header -->
    <div class="sidebar-header-palantir">
      <h2 class="sidebar-main-title">MISSION CONTROL</h2>
      <p class="sidebar-sub-title">THE FELLOWSHIP OF AGENTS</p>
    </div>
    
    <div class="greek-meander-line" style="margin: 4px 0 12px; opacity: 0.15;"></div>

    <nav class="sidebar-nav">
      <!-- THE KEEP -->
      <div class="nav-group">
        <div class="nav-group-label" @click="toggleGroup('keep')">
          <span>— THE KEEP —</span>
          <svg class="nav-group-arrow" :class="{ collapsed: isGroupCollapsed('keep') }" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        
        <div v-show="!isGroupCollapsed('keep')" class="nav-group-items">
          <RouteLinkItem 
            v-for="item in keepItems" 
            :key="item.name"
            class="nav-item-palantir" 
            :to="{ name: item.name }" 
            :active="selectedKey === item.name"
          >
            <div class="nav-circle-wrap">
              <svg class="nav-icon-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path v-if="item.iconPath.startsWith('M')" :d="item.iconPath" />
                <rect v-else-if="item.iconPath.includes('rect')" x="3" y="3" width="18" height="18" rx="2" />
              </svg>
            </div>
            <div class="nav-text-palantir" v-if="!appStore.sidebarCollapsed">
              <span class="nav-title-palantir">{{ item.label }}</span>
              <span class="nav-desc-palantir">{{ item.desc }}</span>
            </div>
          </RouteLinkItem>
        </div>
      </div>

      <!-- THE COMPANY -->
      <div class="nav-group" style="margin-top: 14px;">
        <div class="nav-group-label" @click="toggleGroup('company')">
          <span>— THE COMPANY —</span>
          <svg class="nav-group-arrow" :class="{ collapsed: isGroupCollapsed('company') }" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>

        <div v-show="!isGroupCollapsed('company')" class="nav-group-items">
          <div v-for="agent in companyItems" :key="agent.id" class="agent-status-row">
            <div class="agent-circle-wrap" :class="agent.color">
              <span class="agent-dot" :class="{ active: agent.active }"></span>
            </div>
            <div class="agent-text-palantir" v-if="!appStore.sidebarCollapsed">
              <span class="agent-title-palantir">{{ agent.label }}</span>
              <span class="agent-desc-palantir">{{ agent.desc }}</span>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Footer Controls -->
    <ProfileSelector />
    <ModelSelector />

    <div class="sidebar-footer">
      <!-- Live Clock Panel -->
      <div v-if="!appStore.sidebarCollapsed" class="clock-panel-palantir font-mono">
        {{ currentTime }}
      </div>

      <button class="nav-item logout-item" @click="handleLogout">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span v-if="!appStore.sidebarCollapsed">{{ t("sidebar.logout") }}</span>
        <span v-if="currentUsername && !appStore.sidebarCollapsed" class="logout-username" :title="currentUsername">{{ currentUsername }}</span>
      </button>

      <div class="status-row" v-if="!appStore.sidebarCollapsed">
        <div class="status-indicator" :class="{ connected: appStore.connected, disconnected: !appStore.connected }">
          <span class="status-dot"></span>
          <span class="status-text">{{ appStore.connected ? t("sidebar.connected") : t("sidebar.disconnected") }}</span>
        </div>
        <LanguageSwitch />
      </div>

      <div class="version-info" v-if="!appStore.sidebarCollapsed">
        <div class="version-links">
          <a class="sidebar-footer-link" href="https://github.com/EKKOLearnAI/hermes-studio" target="_blank" rel="noopener noreferrer">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
          </a>
        </div>
        <span class="version-text" @click="openChangelog">v{{ appStore.serverVersion || "0.6.17" }}</span>
        <ThemeSwitch />
      </div>

      <!-- Palantír Quote Footer -->
      <div v-if="!appStore.sidebarCollapsed" class="palantir-quote-footer">
        LOCALHOST:1969 · NOT ALL THOSE WHO WANDER ARE LOST
      </div>

      <NButton v-if="isDesktopShell && !appStore.sidebarCollapsed" type="primary" size="tiny" block class="update-btn" @click="openVersionManagement">
        {{ t('sidebar.versionManagement') }}
      </NButton>
      <NButton v-if="appStore.clientOutdated && !appStore.sidebarCollapsed" type="warning" size="tiny" block class="update-btn" @click="handleReloadClient">
        {{ t('sidebar.reloadClientVersion', { version: appStore.serverVersion }) }}
      </NButton>
      <NButton v-if="appStore.updateAvailable && !appStore.sidebarCollapsed" type="primary" size="tiny" block class="update-btn" :loading="appStore.updating" @click="handleUpdate">
        {{ appStore.updating ? t('sidebar.updating') : t('sidebar.updateVersion', { version: appStore.latestVersion }) }}
      </NButton>
    </div>

    <!-- Toggle sidebar collapse -->
    <div class="sidebar-top-actions">
      <RouteLinkItem class="nav-item sidebar-return-tab" :to="{ name: 'hermes.chat' }" :title="t('sidebar.backToChat')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" />
          <line x1="9" y1="12" x2="21" y2="12" />
        </svg>
        <span v-if="!appStore.sidebarCollapsed">{{ t("sidebar.backToChat") }}</span>
      </RouteLinkItem>
      <button class="collapse-btn" @click="appStore.toggleSidebarCollapsed()" :title="appStore.sidebarCollapsed ? t('sidebar.expand') : t('sidebar.collapse')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline v-if="appStore.sidebarCollapsed" points="9 18 15 12 9 6" />
          <polyline v-else points="15 18 9 12 15 6" />
        </svg>
      </button>
    </div>

    <NModal v-model:show="showChangelog" preset="dialog" :title="t('sidebar.changelog')" style="width: 520px;">
      <div class="changelog-list">
        <div v-for="entry in changelog" :key="entry.version" class="changelog-version-block">
          <div class="changelog-version-header">
            <span class="changelog-version-tag">v{{ entry.version }}</span>
            <span class="changelog-date">{{ entry.date }}</span>
          </div>
          <ul class="changelog-changes">
            <li v-for="(change, idx) in entry.changes" :key="idx">{{ t(change) }}</li>
          </ul>
        </div>
      </div>
    </NModal>
    <VersionManagementModal v-if="isDesktopShell" v-model:show="showVersionManagement" />
  </aside>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;

.sidebar {
  position: relative;
  width: $sidebar-width;
  height: calc(100 * var(--vh));
  background-color: $bg-sidebar;
  border-right: 1px solid $border-color;
  display: flex;
  flex-direction: column;
  padding: 12px 14px 18px;
  flex-shrink: 0;
  transition: width $transition-normal;
}

.sidebar-header-palantir {
  display: flex;
  flex-direction: column;
  padding: 8px 6px;
  flex-shrink: 0;
  overflow: hidden;
  transition: all $transition-normal;
  
  .sidebar-main-title {
    font-size: 15px;
    font-weight: 800;
    color: #c5a880;
    letter-spacing: 2px;
    text-transform: uppercase;
    font-family: $font-serif;
    white-space: nowrap;
    text-shadow: 0 0 10px rgba(197, 168, 128, 0.15);
  }

  .sidebar-sub-title {
    font-size: 8px;
    color: $text-muted;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-top: 2px;
    font-family: $font-ui;
    white-space: nowrap;
  }
}

.sidebar-nav {
  flex: 1;
  display: flex;
  padding-top: 8px;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  min-height: 0;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.nav-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-group-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-group-label {
  font-size: 9px;
  font-weight: 700;
  color: $text-muted;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 4px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  transition: color $transition-fast;

  &:hover {
    color: $text-secondary;
  }
}

.nav-group-arrow {
  transition: transform $transition-fast;
  flex-shrink: 0;

  &.collapsed {
    transform: rotate(-90deg);
  }
}

// Keep items
.nav-item-palantir {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: $radius-sm;
  color: $text-secondary;
  cursor: pointer;
  transition: all $transition-fast;
  width: 100%;
  text-decoration: none;

  &:hover {
    background-color: rgba(197, 168, 128, 0.05);
    color: #ffffff;
    
    .nav-circle-wrap {
      border-color: rgba(197, 168, 128, 0.45);
      background: rgba(15, 12, 10, 0.8);
      box-shadow: 0 0 8px rgba(197, 168, 128, 0.15);
    }
  }

  &.active {
    background-color: rgba(197, 168, 128, 0.07);
    color: #ffffff;
    border-left: 2px solid #c5a880;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;

    .nav-circle-wrap {
      border-color: #c5a880;
      color: #c5a880;
      background: rgba(15, 12, 10, 0.95);
      box-shadow: 0 0 10px rgba(197, 168, 128, 0.25);
    }
  }
}

.nav-circle-wrap {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(197, 168, 128, 0.15);
  background: rgba(15, 12, 10, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all $transition-fast;
  color: $text-secondary;
}

.nav-icon-svg {
  display: block;
}

.nav-text-palantir {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.nav-title-palantir {
  font-family: $font-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
}

.nav-desc-palantir {
  font-size: 9px;
  color: $text-muted;
  font-style: italic;
  margin-top: 1px;
}

// Company items (agents)
.agent-status-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px;
  width: 100%;
}

.agent-circle-wrap {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(197, 168, 128, 0.12);
  background: rgba(15, 12, 10, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  
  &.orange {
    border-color: rgba(229, 95, 79, 0.2);
    .agent-dot.active {
      background-color: #f59e0b;
      box-shadow: 0 0 6px #f59e0b;
    }
  }
  &.green {
    border-color: rgba(102, 187, 106, 0.2);
    .agent-dot.active {
      background-color: #66bb6a;
      box-shadow: 0 0 6px #66bb6a;
    }
  }
  &.blue {
    border-color: rgba(56, 189, 248, 0.2);
    .agent-dot.active {
      background-color: #38bdf8;
      box-shadow: 0 0 6px #38bdf8;
    }
  }
  &.white {
    border-color: rgba(255, 255, 255, 0.2);
    .agent-dot.active {
      background-color: #ffffff;
      box-shadow: 0 0 6px #ffffff;
    }
  }
  &.muted {
    border-color: rgba(110, 98, 80, 0.2);
    .agent-dot {
      background-color: #6e6250;
    }
  }
}

.agent-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #6e6250;
  
  &.active {
    animation: agent-pulse-glow 2.5s infinite ease-in-out;
  }
}

@keyframes agent-pulse-glow {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

.agent-text-palantir {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.agent-title-palantir {
  font-family: $font-serif;
  font-size: 11px;
  font-weight: 700;
  color: $text-secondary;
  letter-spacing: 0.8px;
}

.agent-desc-palantir {
  font-size: 9px;
  color: $text-muted;
  font-style: italic;
}

// Clock panel
.clock-panel-palantir {
  font-size: 11px;
  font-weight: bold;
  color: #c5a880;
  letter-spacing: 0.8px;
  border: 1px solid rgba(197, 168, 128, 0.15);
  border-radius: 4px;
  padding: 5px 8px;
  text-align: center;
  background: rgba(15, 12, 10, 0.5);
  margin-bottom: 6px;
  text-shadow: 0 0 6px rgba(197, 168, 128, 0.2);
}

.palantir-quote-footer {
  font-size: 8px;
  color: $text-muted;
  letter-spacing: 0.5px;
  text-align: center;
  padding: 6px 4px 0;
  border-top: 1px solid rgba(197, 168, 128, 0.08);
  margin-top: 6px;
  line-height: 1.4;
}

.sidebar-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid $border-color;
}

.sidebar-return-tab {
  flex: 1;
  min-width: 0;
  padding: 8px 10px;
  font-size: 13px;
}

.collapse-btn {
  background: none;
  border: 1px solid rgba(197, 168, 128, 0.1);
  color: $text-muted;
  border-radius: $radius-sm;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all $transition-fast;

  &:hover {
    color: #ffffff;
    border-color: rgba(197, 168, 128, 0.3);
    background: rgba(197, 168, 128, 0.05);
  }
}

.sidebar-footer {
  padding-top: 10px;
  border-top: 1px solid $border-color;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.logout-item {
  color: $text-secondary;
  padding: 8px 10px !important;

  &:hover {
    color: $error;
    background: rgba(var(--error-rgb), 0.05) !important;
  }

  > span:not(.logout-username) {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.logout-username {
  margin-left: auto;
  max-width: 96px;
  color: $text-muted;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 0 4px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding-left: 8px;
  font-size: 11px;
  color: $text-secondary;

  &.connected .status-dot {
    background-color: $success;
    box-shadow: 0 0 6px rgba(var(--success-rgb), 0.5);
  }

  &.disconnected .status-dot {
    background-color: $error;
  }
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.version-info {
  padding: 2px 0 6px 8px;
  font-size: 11px;
  color: $text-muted;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  overflow: hidden;
}

.version-links {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 6px;
}

.sidebar-footer-link {
  color: $text-muted;
  display: flex;
  align-items: center;
  transition: color $transition-fast;

  &:hover {
    color: $text-primary;
  }
}

.version-text {
  flex: 0 0 auto;
  overflow: visible;
  white-space: nowrap;
  cursor: pointer;
  transition: color $transition-fast;

  &:hover {
    color: $accent-primary;
  }
}

.version-info :deep(.theme-switch-container) {
  flex-shrink: 0;
}

.update-btn {
  margin: 4px 0 0;
  border-radius: $radius-sm;
}

.changelog-list {
  max-height: min(70vh, 640px);
  overflow-y: auto;
}

.changelog-version-block {
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
}

.changelog-version-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.changelog-version-tag {
  font-weight: 600;
  font-size: 14px;
  color: $text-primary;
  font-family: $font-code;
}

.changelog-date {
  font-size: 12px;
  color: $text-muted;
}

.changelog-changes {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    font-size: 13px;
    color: $text-secondary;
    padding: 4px 0 4px 16px;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 12px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: $text-muted;
    }
  }
}

// Collapsed sidebar
.sidebar.collapsed {
  width: $sidebar-collapsed-width;
  padding: 12px 8px 18px;
  overflow: hidden;

  .sidebar-header-palantir {
    padding: 4px 0;
    align-items: center;
    .sidebar-main-title, .sidebar-sub-title {
      display: none;
    }
  }

  .nav-group-label {
    justify-content: center;
    span, svg {
      display: none;
    }
    &::after {
      content: '···';
      font-size: 12px;
      color: $text-muted;
    }
  }

  .nav-item-palantir {
    padding: 8px 0;
    justify-content: center;
  }
  
  .agent-status-row {
    padding: 6px 0;
    justify-content: center;
  }
}
</style>
