<template>
  <v-app class="app-shell">
    <v-app-bar class="maple-nav" color="surface" elevation="0">
      <v-container class="d-flex align-center">
        <v-app-bar-title class="nav-title">
          <v-icon icon="mdi-maple-leaf" />
          楓葉森林番茄鐘
        </v-app-bar-title>

        <v-btn class="nav-btn" prepend-icon="mdi-home" to="/">首頁</v-btn>
        <v-btn class="nav-btn" prepend-icon="mdi-format-list-bulleted" to="/list">事項</v-btn>
        <v-btn class="nav-btn" prepend-icon="mdi-cog" to="/settings">設定</v-btn>
      </v-container>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
</script>

<style>
html {
  background: #8ec36a;
}

body {
  min-width: 320px;
  background:
    linear-gradient(180deg, rgba(119, 183, 210, 0.85), rgba(238, 214, 143, 0.72) 52%, rgba(92, 146, 65, 0.88)),
    repeating-linear-gradient(90deg, rgba(74, 44, 26, 0.08) 0 2px, transparent 2px 12px);
}

.app-shell {
  color: #3a2419;
  background: transparent;
}

.maple-nav {
  border-bottom: 5px solid #3a2419;
  background: #ffe08b !important;
  color: #3a2419 !important;
}

.nav-title {
  min-width: fit-content;
  color: #3a2419;
  font-weight: 900;
}

.nav-title .v-icon {
  margin-right: 8px;
  color: #d94f3f;
}

.nav-btn {
  margin-left: 8px;
  border: 3px solid #3a2419;
  border-radius: 8px;
  background: #fff1bd;
  box-shadow: 0 4px 0 #3a2419;
  color: #3a2419;
  font-weight: 900;
}

.v-table {
  overflow: hidden;
  border: 4px solid #4a2c1a;
  border-radius: 8px;
  background: #fff8dc !important;
  box-shadow: 0 6px 0 #2f2015;
}

.v-table th {
  background: #ffe08b;
  color: #3a2419;
  font-weight: 900 !important;
}

.v-table td {
  color: #3a2419;
}

.v-field {
  border-radius: 8px !important;
}

@media (max-width: 720px) {
  .maple-nav .v-container {
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .nav-title {
    flex-basis: 100%;
  }

  .nav-btn {
    min-width: 0;
    margin-left: 0;
  }
}
</style>
