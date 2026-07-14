<script setup>
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

import { useAuth } from '@/composables/useAuth';

const { login } = useAuth();

const form = reactive({
    loginId: 'admin',
    password: '1111',
});
const loading = ref(false);

async function handleSubmit() {
    loading.value = true;
    try {
        await login(form.loginId, form.password);
        ElMessage.success('로그인되었습니다.');
    } catch (err) {
        ElMessage.error(err.message || '로그인에 실패했습니다.');
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="login-form">
        <h2>로그인</h2>
        <el-form label-position="top" @submit.prevent="handleSubmit">
            <el-form-item label="아이디">
                <el-input v-model="form.loginId" placeholder="loginId" />
            </el-form-item>
            <el-form-item label="비밀번호">
                <el-input v-model="form.password" type="password" placeholder="password" show-password />
            </el-form-item>
            <el-button type="primary" :loading="loading" native-type="submit" style="width: 100%">로그인</el-button>
        </el-form>
    </div>
</template>

<style scoped>
.login-form {
    max-width: 360px;
    margin: 80px auto;
    padding: 32px;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
}
</style>
