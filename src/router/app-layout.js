import { defineAsyncComponent } from 'vue';
import guards from './guards';

const Layout = defineAsyncComponent(() => import('../layouts/MainLayout.vue'));
const Home = defineAsyncComponent(() => import('../views/Home.vue'));
const AboutUs = defineAsyncComponent(() => import('../views/admin/event/about-us/AboutUs.vue'));
const AboutUsProfile = defineAsyncComponent(() => import('../views/admin/event/about-us/about-us-profile/AboutUsProfile.vue'));
const address = defineAsyncComponent(()=> import('../views/admin/address/Address.vue'));
const blog= defineAsyncComponent(() => import('../views/admin/blog/Blog.vue'))
const BlogCategory= defineAsyncComponent(() => import('../views/admin/blog/blog-category/BlogCategory.vue'))

// import Home from '@/views/Home.vue';
import hello from '@/views/hello.vue';

export default {
  path: '/',
  name: 'DashboardLayout',
  redirect: '/',
  component: Layout,
  props: true,
  beforeEnter: guards.loggedInGuard,
  children: [
    {
      path: '',
      name: 'Home',
      component: Home
    },
     {
      path: '/hello',
      name: 'Hello',
      component: hello
    },
    // {
    //   path: '/partner/',
    //   name: 'partner',
    //   component: () => import('../views/admin/partner/Partner.vue')
    // },
    {
      path: '/career/',
      name: 'career',
      component: () => import('../views/admin/career/Career.vue')
    },
    {
      path: '/career-applicants/',
      name: 'CareerApplicants',
      component: () => import('../views/admin/career/CareerApplyRequests.vue')
    },
    // {
    //   path: '/training-enquiry/',
    //   name: 'TrainingEnquiry',
    //   component: () => import('../views/admin/training/TrainingEnquiry.vue')
    // },
    {
      path: '/training/:id/schedule/',
      name: 'training-schedule',
      component: () => import('../views/admin/training/schedule/Schedule.vue')
    },
    // {
    //   path: '/report/register/list/',
    //   name: 'report-register-list',
    //   component: () => import('../views/admin/report-list/registration/Registration.vue')
    // },
    // {
    //   path: '/report/contact/list/',
    //   name: 'report-contact-list',
    //   component: () => import('../views/admin/report-list/contact-message/ContactMessage.vue')
    // },
    // {
    //   path: '/change-password/',
    //   name: 'change-password',
    //   component: () => import('../views/authentication/change-password/ChangePassword.vue')
    // },
    // {
    //   path: '/event/service/',
    //   name: 'event-service',
    //   component: () => import('../views/admin/event/service/Service.vue')
    // },
    {
      path: '/training/',
      name: 'event-training',
      component: () => import('../views/admin/event/event-training/EventTraining.vue')
    },
    {
      path: '/training/add/',
      name: 'event-training-add',
      component: () => import('../views/admin/event/event-training/AddTraining.vue')
    },
    {
      path: '/training/:id/details/',
      name: 'event-training-details',
      component: () => import('../views/admin/event/event-training/EventTrainingDetails.vue')
    },
    {
      path: '/training/schedule/calendar/',
      name: 'event-training-calendar',
      component: () => import('../views/admin/event/event-training/training-schedule/ScheduleCalendar.vue')
    },
    // {
    //   path: '/event/banner/',
    //   name: 'event-banner',
    //   component: () => import('../views/admin/event/banner/Banner.vue')
    // },
    // {
    //   path: '/gallery-events/',
    //   name: 'GalleryEvents',
    //   component: () => import('../views/admin/event/gallery/GalleryEventListing.vue')
    // },
    // {
    //   path: '/gallery-events/:id/details/',
    //   name: 'GalleryEventsDetails',
    //   component: () => import('../views/admin/event/gallery/DetailsPage.vue')
    // },
    // {
    //   path: '/video-gallery-events/',
    //   name: 'VideoGalleryEvents',
    //   component: () => import('../views/admin/event/video-gallery/Videos.vue')
    // },
    // {
    //   path: '/transaction/:type/',
    //   name: 'transactions',
    //   component: () => import('../views/admin/transaction/TransactionList.vue')
    // },
    // {
    //   path: '/testimonial/',
    //   name: 'testimonial',
    //   component: () => import('../views/admin/event/testimonials/Testimonials.vue')
    // },
    {
      path: '/address/',
      name: 'address',
      component: () => import('../views/admin/address/Address.vue')
    },
    {
      path: '/solutions/',
      name: 'solutions',
      component: () => import('../views/admin/solutions/Solutions.vue')
    },
    {
      path: '/blog/',
      name: 'blog',
      component: () => import('../views/admin/blog/Blog.vue')
    },
    {
      path: '/blog-category/',
      name: 'blog-category',
      component: () => import('../views/admin/blog/blog-category/BlogCategory.vue')
    },
    {
      path: '/about-us/',
      name: 'about-us-list',
      component: () => import('../views/admin/event/about-us/AboutUs.vue')
    },
    {
      path: '/about-us-profile/',
      name: 'about-us-profile-list',
      component: () => import('../views/admin/event/about-us/about-us-profile/AboutUsProfile.vue')
    }
    // {
    //   path: '/management/',
    //   name: 'management-list',
    //   component: () => import('../views/admin/management/Management.vue')
    // }
  ]
};
