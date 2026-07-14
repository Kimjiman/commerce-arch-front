import { createApp } from 'vue';

import plugins from '@/install/plugins';
import directive from '@/install/directive';
import './assets/main.css';
import App from './App.vue';

const app = createApp(App);

app.use(plugins).use(directive);

app.mount('#app');
