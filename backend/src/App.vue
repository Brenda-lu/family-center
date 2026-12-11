<template>
	<div id="app">
		<hello-world msg="a coderwhy vue template" />
		<div>
			<router-link to="/login">登录</router-link>
			<router-link to="/main">主页</router-link>
			<router-link to="/main/system">系统</router-link>
		</div>
		<router-view></router-view>
	</div>
</template>

<script lang="ts" setup>
	import HelloWorld from "@/components/HelloWorld.vue";
</script>

<style>
	#app {
		font-family: Avenir, Helvetica, Arial, sans-serif;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		text-align: center;
		color: #2c3e50;
		margin-top: 60px;
	}
</style>
