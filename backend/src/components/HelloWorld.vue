<template>
	<div class="home">
		<h2>{{ msg }}</h2>
	</div>
</template>

<script setup lang="ts">
	import { ref } from "vue";
	const msg = ref<string>("hello world");
</script>
