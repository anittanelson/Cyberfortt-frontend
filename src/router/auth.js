// src/router/routes/auth.js or similar file

import guards from './guards';
import BlankLayout from '@/layouts/BlankLayout.vue';

export default {
  path: '/',
  name: 'AuthLayout',
  component: BlankLayout,
  beforeEnter: guards.statusGuard,

  children: [
    {
      path: 'login', // removed leading slash for nested route
      name: 'LoginPage',
      component: () => import('../views/authentication/login/Login.vue')
    },
    {
      path: 'otp-verify/:user_id', // removed leading slash for nested route
      name: 'VerifyOtp',
      component: () => import('../views/authentication/login/OtpVerify.vue')
    }
  ]
};
