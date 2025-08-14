import 'lego-framework-vue3/src/style.scss';
import 'lego-css/src/scss/variables/lego-variables.scss';

import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import lego from "./plugins/lego"
import axios from "secure-axios";


const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(lego);
app.use(axios);


app.mount('#app');
