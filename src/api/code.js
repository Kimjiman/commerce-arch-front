import { http } from '@/api/index';

export function listCodeGroups() {
    return http.get('/code/codeGroup');
}
