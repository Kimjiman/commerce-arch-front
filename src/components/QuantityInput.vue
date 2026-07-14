<script setup>
defineProps({
    min: { type: Number, default: 1 },
    max: { type: Number, default: undefined },
});

const quantity = defineModel({ type: Number, default: 1 });
</script>

<template>
    <el-input-number v-model="quantity" :min="min" :max="max" size="small" controls-position="right" />
</template>
