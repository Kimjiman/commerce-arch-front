import { ref } from 'vue';
import { defineStore } from 'pinia';

import * as codeApi from '@/api/code';

export const useCodeStore = defineStore('code', () => {
    const groups = ref([]);
    const loaded = ref(false);

    async function load() {
        if (loaded.value) return;
        groups.value = await codeApi.listCodeGroups();
        loaded.value = true;
    }

    function reset() {
        groups.value = [];
        loaded.value = false;
    }

    function codesOf(groupName) {
        return groups.value.find((g) => g.name === groupName)?.codeModelList ?? [];
    }

    function label(groupName, code) {
        return codesOf(groupName).find((c) => c.code === code)?.name ?? code;
    }

    return { groups, loaded, load, reset, codesOf, label };
});
