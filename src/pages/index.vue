<template>
  <v-container class="home-shell px-3 px-md-6">
    <section ref="heroPanelRef" class="hero-panel position-relative">
      <div ref="forestBackRef" class="forest-layer forest-layer-back" />
      <div ref="forestFrontRef" class="forest-layer forest-layer-front" />

      <div aria-hidden="true" class="sparkle-field">
        <span
          v-for="idx in 9"
          :key="idx"
          class="sparkle"
          :style="sparkleStyle(idx)"
        />
      </div>

      <v-row align="center" class="hero-content">
        <v-col cols="12" md="5">
          <div ref="mascotStageRef" aria-hidden="true" class="mascot-stage">
            <img ref="mapleBadgeRef" alt="" class="maple-badge" src="/maple-timer.svg">

            <div ref="pixelCharacterRef" class="pixel-character">
              <span class="hat" />
              <span class="face" />
              <span class="body" />
              <span class="boot boot-left" />
              <span class="boot boot-right" />
            </div>

            <div ref="questSignRef" class="quest-sign">
              <span>Lv. {{ level }}</span>
              <strong>{{ modeLabel }}</strong>
            </div>
          </div>
        </v-col>

        <v-col cols="12" md="7">
          <div ref="timerCardRef" class="timer-card">
            <div class="timer-card__header">
              <div>
                <p class="eyebrow">Mushroom Forest Pomodoro</p>
                <h1>楓葉森林番茄鐘</h1>
              </div>

              <v-chip class="status-chip" :color="statusColor" label>
                {{ statusText }}
              </v-chip>
            </div>

            <div class="timer-orb" :style="{ '--progress': `${progress * 100}%` }">
              <div aria-live="polite" class="timer-display">
                <digit-number
                  v-for="(char, idx) in displayChars"
                  :key="`${char}-${idx}`"
                  class="timer-digit"
                  color="#fff4b8"
                  :data="char"
                />
              </div>
            </div>

            <div class="quest-box">
              <span class="quest-box__label">目前任務</span>
              <strong>{{ currentTaskText }}</strong>
            </div>

            <div ref="controlRowRef" class="control-row d-flex">
              <v-btn
                class="pixel-btn"
                :color="isRunning ? 'warning' : 'primary'"
                :prepend-icon="isRunning ? 'mdi-pause' : 'mdi-play'"
                size="large"
                @click="toggleTimer"
              >
                {{ isRunning ? '暫停' : '開始' }}
              </v-btn>

              <v-btn
                class="pixel-btn"
                color="secondary"
                prepend-icon="mdi-refresh"
                size="large"
                variant="flat"
                @click="resetTimer"
              >
                重置
              </v-btn>

              <v-btn
                class="pixel-btn"
                color="success"
                :disabled="!activeTask"
                prepend-icon="mdi-check-bold"
                size="large"
                variant="flat"
                @click="finishCurrentTask"
              >
                完成任務
              </v-btn>
            </div>
          </div>
        </v-col>
      </v-row>
    </section>

    <v-row class="dashboard-row">
      <v-col cols="12" md="6">
        <section class="info-panel">
          <div class="panel-title">
            <v-icon icon="mdi-sword-cross" />
            <h2>任務告示板</h2>
          </div>

          <v-list class="quest-list" density="comfortable">
            <v-list-item
              v-for="item in list.items.slice(0, 4)"
              :key="item.id"
              :active="activeTask?.id === item.id"
              rounded="lg"
              @click="selectTask(item)"
            >
              <template #prepend>
                <v-icon :icon="activeTask?.id === item.id ? 'mdi-maple-leaf' : 'mdi-checkbox-blank-circle-outline'" />
              </template>

              <v-list-item-title>{{ item.text }}</v-list-item-title>
            </v-list-item>

            <v-list-item v-if="list.items.length === 0" rounded="lg">
              <template #prepend>
                <v-icon icon="mdi-map-marker-plus" />
              </template>

              <v-list-item-title>到「事項」新增三個字以上的任務</v-list-item-title>
            </v-list-item>
          </v-list>
        </section>
      </v-col>

      <v-col cols="12" md="6">
        <section class="info-panel">
          <div class="panel-title">
            <v-icon icon="mdi-castle" />
            <h2>冒險紀錄</h2>
          </div>

          <div class="stats-grid">
            <div>
              <span>未完成</span>
              <strong>{{ list.items.length }}</strong>
            </div>

            <div>
              <span>已完成</span>
              <strong>{{ list.finishedItems.length }}</strong>
            </div>

            <div>
              <span>鈴聲</span>
              <strong>{{ settings.selectedAlarm.name }}</strong>
            </div>
          </div>
        </section>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
  import { gsap } from 'gsap'
  import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
  import DigitNumber from '@/components/DigitNumber.vue'
  import { useListStore } from '@/stores/list'
  import { useSettingsStore } from '@/stores/settings'

  const WORK_SECONDS = 25 * 60
  const BREAK_SECONDS = 5 * 60

  const list = useListStore()
  const settings = useSettingsStore()
  const mode = ref('work')
  const secondsLeft = ref(WORK_SECONDS)
  const isRunning = ref(false)
  const timerId = ref(null)
  const resetNotice = ref(false)
  const resetNoticeId = ref(null)
  const heroPanelRef = ref(null)
  const forestBackRef = ref(null)
  const forestFrontRef = ref(null)
  const mascotStageRef = ref(null)
  const mapleBadgeRef = ref(null)
  const pixelCharacterRef = ref(null)
  const questSignRef = ref(null)
  const timerCardRef = ref(null)
  const controlRowRef = ref(null)
  let gsapContext
  let characterTween
  let forestBackTween
  let forestFrontTween

  const totalSeconds = computed(() => mode.value === 'work' ? WORK_SECONDS : BREAK_SECONDS)
  const progress = computed(() => 1 - (secondsLeft.value / totalSeconds.value))
  const modeLabel = computed(() => mode.value === 'work' ? '專注任務' : '森林休息')
  const statusText = computed(() => {
    if (resetNotice.value) return '已重置'
    return isRunning.value ? '冒險中' : '待命中'
  })
  const statusColor = computed(() => {
    if (resetNotice.value) return 'warning'
    return isRunning.value ? 'success' : 'secondary'
  })
  const level = computed(() => Math.max(1, list.finishedItems.length + 1))
  const activeTask = computed(() => {
    if (!list.currentItem) return list.items[0]
    return list.items.find(item => item.id === list.currentItem) || list.items[0]
  })
  const currentTaskText = computed(() => activeTask.value?.text || '等待新的冒險任務')
  const displayTime = computed(() => {
    const minutes = Math.floor(secondsLeft.value / 60).toString().padStart(2, '0')
    const seconds = (secondsLeft.value % 60).toString().padStart(2, '0')
    return `${minutes}:${seconds}`
  })
  const displayChars = computed(() => displayTime.value.split(''))
  const sparkleStyle = idx => {
    const positions = [
      [9, 18],
      [18, 62],
      [31, 28],
      [44, 12],
      [57, 70],
      [69, 22],
      [78, 58],
      [88, 34],
      [94, 76],
    ]
    const [left, top] = positions[idx - 1]

    return {
      '--sparkle-left': `${left}%`,
      '--sparkle-top': `${top}%`,
      '--sparkle-delay': `${idx * 0.17}s`,
    }
  }

  const clearTimer = () => {
    if (!timerId.value) return
    clearInterval(timerId.value)
    timerId.value = null
  }

  const clearResetNotice = () => {
    if (!resetNoticeId.value) return
    clearTimeout(resetNoticeId.value)
    resetNoticeId.value = null
  }

  const showResetNotice = () => {
    clearResetNotice()
    resetNotice.value = true
    resetNoticeId.value = setTimeout(() => {
      resetNotice.value = false
      resetNoticeId.value = null
    }, 900)
  }

  const playAlarm = () => {
    const audio = new Audio(settings.selectedAlarm.file)
    audio.play().catch(() => {})
  }

  const switchMode = () => {
    playAlarm()
    mode.value = mode.value === 'work' ? 'break' : 'work'
    secondsLeft.value = totalSeconds.value
  }

  const tick = () => {
    if (secondsLeft.value > 0) {
      secondsLeft.value--
      return
    }

    switchMode()
  }

  const toggleTimer = () => {
    resetNotice.value = false
    clearResetNotice()
    isRunning.value = !isRunning.value
    if (!isRunning.value) {
      clearTimer()
      return
    }

    timerId.value = setInterval(tick, 1000)
  }

  const resetTimer = () => {
    isRunning.value = false
    clearTimer()
    mode.value = 'work'
    secondsLeft.value = WORK_SECONDS
    showResetNotice()
  }

  const pulseControls = () => {
    if (!controlRowRef.value) return
    gsap.fromTo(
      controlRowRef.value,
      { y: 0 },
      { y: -4, duration: 0.16, repeat: 1, yoyo: true, ease: 'power2.out' },
    )
  }

  const selectTask = item => {
    list.currentItem = item.id
  }

  const finishCurrentTask = () => {
    if (!activeTask.value) return

    const idx = list.items.findIndex(item => item.id === activeTask.value.id)
    if (idx === -1) return

    const [finishedItem] = list.items.splice(idx, 1)
    list.finishedItems.push({
      ...finishedItem,
      finishedAt: new Date().toISOString(),
    })
    list.currentItem = list.items[0]?.id || ''
  }

  watch(mode, () => {
    secondsLeft.value = totalSeconds.value
  })

  watch(isRunning, running => {
    if (characterTween) characterTween.timeScale(running ? 1.45 : 0.8)
    if (forestBackTween) forestBackTween.timeScale(running ? 1.35 : 0.6)
    if (forestFrontTween) forestFrontTween.timeScale(running ? 1.25 : 0.5)

    if (pixelCharacterRef.value) {
      gsap.to(pixelCharacterRef.value, {
        rotate: running ? 1.8 : 0,
        scale: running ? 1.03 : 1,
        duration: 0.35,
        ease: 'back.out(2)',
      })
    }

    pulseControls()
  })

  watch(resetNotice, active => {
    if (!active || !timerCardRef.value) return

    gsap.fromTo(
      timerCardRef.value,
      { x: 0 },
      { x: 5, duration: 0.08, repeat: 5, yoyo: true, ease: 'power1.inOut' },
    )
  })

  onMounted(async () => {
    await nextTick()

    gsapContext = gsap.context(() => {
      gsap.from(heroPanelRef.value, {
        autoAlpha: 0,
        y: 18,
        duration: 0.65,
        ease: 'power2.out',
      })

      gsap.from([timerCardRef.value, mascotStageRef.value], {
        autoAlpha: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.12,
        ease: 'back.out(1.5)',
      })

      gsap.from('.sparkle', {
        autoAlpha: 0,
        scale: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'back.out(2)',
      })

      gsap.to('.sparkle', {
        y: -10,
        autoAlpha: 0.25,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        stagger: 0.16,
        ease: 'sine.inOut',
      })

      characterTween = gsap.to(pixelCharacterRef.value, {
        y: -12,
        duration: 1.45,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.to(mapleBadgeRef.value, {
        rotate: 6,
        y: -6,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.to(questSignRef.value, {
        rotate: -1.8,
        y: -5,
        duration: 1.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      forestBackTween = gsap.to(forestBackRef.value, {
        backgroundPositionX: '-96px',
        duration: 12,
        repeat: -1,
        ease: 'none',
      })

      forestFrontTween = gsap.to(forestFrontRef.value, {
        backgroundPositionX: '-92px',
        duration: 8,
        repeat: -1,
        ease: 'none',
      })
    }, heroPanelRef.value)
  })

  onUnmounted(() => {
    clearTimer()
    clearResetNotice()
    gsapContext?.revert()
  })
</script>

<style scoped>
.home-shell {
  max-width: 1180px;
  padding-top: 32px;
  padding-bottom: 56px;
}

.hero-panel {
  position: relative;
  min-height: calc(100vh - 128px);
  overflow: hidden;
  border: 5px solid #59351e;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #7eb7d9 0%, #cdebb7 46%, #8fc15f 46%, #579742 100%);
  box-shadow: 0 12px 0 #2f2015, 0 24px 40px rgba(45, 32, 22, 0.32);
}

.forest-layer {
  position: absolute;
  right: -24px;
  left: -24px;
  background-repeat: repeat-x;
  image-rendering: pixelated;
}

.forest-layer-back {
  top: 32%;
  height: 120px;
  background:
    linear-gradient(135deg, transparent 35%, #467c37 35% 65%, transparent 65%) 0 0 / 96px 96px repeat-x;
  opacity: 0.75;
}

.forest-layer-front {
  bottom: 0;
  height: 108px;
  background:
    linear-gradient(180deg, transparent 0 32px, #3e7c33 32px 64px, #2c612b 64px),
    repeating-linear-gradient(90deg, #74451e 0 18px, #5d351b 18px 28px, transparent 28px 92px);
}

.sparkle-field {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.sparkle {
  position: absolute;
  top: var(--sparkle-top);
  left: var(--sparkle-left);
  width: 12px;
  height: 12px;
  background:
    linear-gradient(90deg, transparent 0 4px, #fff4b8 4px 8px, transparent 8px),
    linear-gradient(transparent 0 4px, #fff4b8 4px 8px, transparent 8px);
  filter: drop-shadow(0 0 6px rgba(255, 244, 184, 0.8));
  image-rendering: pixelated;
  animation: sparkle-blink 1.9s var(--sparkle-delay) infinite steps(2, jump-none);
}

@keyframes sparkle-blink {
  50% {
    opacity: 0.45;
    transform: scale(1.3);
  }
}

.hero-content {
  position: relative;
  z-index: 2;
  min-height: calc(100vh - 128px);
  padding: 32px;
}

.mascot-stage {
  position: relative;
  display: grid;
  min-height: 420px;
  place-items: center;
}

.maple-badge {
  position: absolute;
  top: 24px;
  left: 4px;
  width: clamp(92px, 14vw, 148px);
  filter: drop-shadow(0 8px 0 rgba(57, 35, 24, 0.3));
}

.pixel-character {
  position: relative;
  width: 180px;
  height: 260px;
  image-rendering: pixelated;
  transform-origin: 50% 82%;
  will-change: transform;
}

.pixel-character span {
  position: absolute;
  display: block;
  border: 5px solid #3a2419;
  box-shadow: 8px 8px 0 rgba(53, 32, 20, 0.24);
}

.hat {
  top: 8px;
  left: 36px;
  width: 108px;
  height: 58px;
  border-radius: 8px 8px 0 0;
  background: #d94f3f;
}

.hat::after {
  position: absolute;
  top: -24px;
  left: 34px;
  width: 38px;
  height: 34px;
  background: #5f9b47;
  border: 5px solid #3a2419;
  content: "";
  transform: rotate(-16deg);
}

.face {
  top: 62px;
  left: 42px;
  width: 96px;
  height: 80px;
  border-radius: 12px;
  background:
    radial-gradient(circle at 30% 42%, #3a2419 0 5px, transparent 6px),
    radial-gradient(circle at 70% 42%, #3a2419 0 5px, transparent 6px),
    linear-gradient(#ffd8a0, #f4b775);
}

.body {
  top: 138px;
  left: 28px;
  width: 124px;
  height: 88px;
  border-radius: 10px;
  background: linear-gradient(90deg, #3e78bd 0 50%, #f2d265 50%);
}

.boot {
  bottom: 0;
  width: 56px;
  height: 40px;
  border-radius: 6px;
  background: #6a3d22;
}

.boot-left {
  left: 30px;
}

.boot-right {
  right: 30px;
}

.quest-sign {
  position: absolute;
  right: 8px;
  bottom: 42px;
  width: min(220px, 52vw);
  padding: 16px;
  border: 5px solid #4a2c1a;
  border-radius: 8px;
  background: #ffe08b;
  color: #442817;
  box-shadow: 0 8px 0 #2f2015;
}

.quest-sign span {
  display: block;
  font-size: 0.85rem;
  font-weight: 800;
}

.quest-sign strong {
  display: block;
  margin-top: 4px;
  font-size: 1.5rem;
}

.timer-card,
.info-panel {
  border: 5px solid #4a2c1a;
  border-radius: 8px;
  background: rgba(255, 248, 220, 0.94);
  box-shadow: 0 8px 0 #2f2015;
  color: #3a2419;
}

.timer-card {
  padding: clamp(20px, 3vw, 34px);
  will-change: transform;
}

.timer-card__header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
}

.eyebrow {
  margin: 0 0 6px;
  color: #a04936;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 5vw, 4rem);
  line-height: 1.05;
}

.status-chip {
  border: 3px solid #4a2c1a;
  font-weight: 900;
}

.timer-orb {
  display: grid;
  width: min(100%, 560px);
  aspect-ratio: 1 / 0.44;
  margin: 30px auto 24px;
  padding: 12px;
  place-items: center;
  border: 5px solid #3a2419;
  border-radius: 8px;
  background:
    linear-gradient(#332016, #332016) padding-box,
    conic-gradient(#e75b45 var(--progress), #7d4b2a 0) border-box;
}

.timer-display {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background:
    linear-gradient(180deg, #1f332a, #16241e),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.04) 0 2px, transparent 2px 8px);
}

.timer-digit {
  width: clamp(30px, 8vw, 72px);
}

.quest-box {
  display: grid;
  gap: 6px;
  padding: 14px 16px;
  border: 4px solid #70411f;
  border-radius: 8px;
  background: #fff1bd;
}

.quest-box__label {
  color: #9a4c35;
  font-size: 0.82rem;
  font-weight: 900;
}

.quest-box strong {
  font-size: clamp(1.2rem, 3vw, 1.7rem);
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.pixel-btn {
  min-width: 132px;
  border: 3px solid #3a2419;
  border-radius: 8px;
  box-shadow: 0 5px 0 #3a2419;
  font-weight: 900;
  transition: filter 0.18s ease, transform 0.18s ease;
}

.pixel-btn:hover {
  filter: brightness(1.05);
  transform: translateY(-2px);
}

.dashboard-row {
  margin-top: 28px;
}

.info-panel {
  height: 100%;
  padding: 20px;
}

.panel-title {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
}

.panel-title h2 {
  margin: 0;
  font-size: 1.4rem;
}

.quest-list {
  background: transparent;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.stats-grid div {
  min-width: 0;
  padding: 14px;
  border: 3px solid #70411f;
  border-radius: 8px;
  background: #fff1bd;
}

.stats-grid span,
.stats-grid strong {
  display: block;
}

.stats-grid span {
  color: #9a4c35;
  font-size: 0.82rem;
  font-weight: 900;
}

.stats-grid strong {
  overflow: hidden;
  margin-top: 6px;
  font-size: clamp(1.1rem, 3vw, 1.8rem);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 720px) {
  .home-shell {
    padding-top: 16px;
  }

  .hero-panel,
  .hero-content {
    min-height: auto;
  }

  .hero-content {
    padding: 18px;
  }

  .mascot-stage {
    min-height: 300px;
  }

  .pixel-character {
    width: 136px;
    height: 198px;
  }

  .pixel-character span {
    border-width: 4px;
    box-shadow: 6px 6px 0 rgba(53, 32, 20, 0.2);
  }

  .hat {
    top: 6px;
    left: 27px;
    width: 82px;
    height: 44px;
  }

  .hat::after {
    top: -18px;
    left: 26px;
    width: 29px;
    height: 26px;
    border-width: 4px;
  }

  .face {
    top: 47px;
    left: 32px;
    width: 73px;
    height: 61px;
  }

  .body {
    top: 105px;
    left: 21px;
    width: 94px;
    height: 67px;
  }

  .boot {
    width: 43px;
    height: 30px;
  }

  .boot-left {
    left: 23px;
  }

  .boot-right {
    right: 23px;
  }

  .quest-sign {
    right: 0;
    bottom: 20px;
  }

  .timer-card__header,
  .control-row {
    align-items: stretch;
    flex-direction: column;
  }

  .timer-orb {
    aspect-ratio: 1 / 0.55;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sparkle {
    animation: none;
  }

  .pixel-btn {
    transition: none;
  }
}
</style>
