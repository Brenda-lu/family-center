<template>
  <router-view></router-view>
</template>

<script lang="ts" setup></script>

<style>
html.dark {
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  html {
    background: #141414;
  }
}
</style>
