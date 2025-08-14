import { useUserStore } from '@/store/user';
import axios from 'secure-axios';
import urls from '../data/urls';

const checkStatus = async (fn) => {
  const userStore = useUserStore();

  if (userStore.checkedStatus === true || userStore.needChecking === false) {
    return fn();
  }

  try {
    const response = await axios.get(urls.auth.status);
    const json = response.data;

    if (json.loggedIn === true) {
      userStore.setUser(json.user);
    } else {
      userStore.signOut(); // ✅ updated
    }

    if (json['public-key']) {
      userStore.publicKey = json['public-key']; // optional, if used
    }

    return fn();
  } catch (error) {
    userStore.signOut(); // ✅ updated
    return fn();
  }
};

export default {
  statusGuard(to, from, next) {
    checkStatus(() => {
      next();
    });
  },

  loggedInGuard(to, from, next) {
    const userStore = useUserStore();

    if (userStore.needChecking === false) {
      next();
    } else {
      checkStatus(() => {
        const currentUser = userStore.currentUser; // from state directly
        if (!currentUser?.name) {
          next('/login/');
        } else {
          next();
        }
      });
    }
  }
};
