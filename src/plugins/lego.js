import Button from 'lego-framework-vue3/src/components/LegoButton.vue';
import Modal from 'lego-framework-vue3/src/containers/Modal.vue';
import Tabs from 'lego-framework-vue3/src/containers/Tab.vue';
import Tab from 'lego-framework-vue3/src/containers/Tab.vue';

import FormInput from 'lego-framework-vue3/src/form-controls/FormInput.vue';
import FormTextArea from 'lego-framework-vue3/src/form-controls/FormTextArea.vue';
import Form from 'lego-framework-vue3/src/form-controls/BaseForm';
import SimpleForm from 'lego-framework-vue3/src/form-controls/SimpleForm.vue';
import VueTable from 'lego-framework-vue3/src/tables/VueTable.vue';

import EditButton from 'lego-framework-vue3/src/components/LegoButton.vue';
import DeleteButton from 'lego-framework-vue3/src/components/LegoButton.vue';
import FormCheckbox from 'lego-framework-vue3/src/form-controls/FormCheckbox.vue';
import LoadingAnimation from 'lego-framework-vue3/src/svg-icons/LoadingAnimationBubbles.vue';
import FormFileInput from 'lego-framework-vue3/src/form-controls/FormFileInput.vue';
import DeleteModal from '../components/DeleteModal';
import FormDatePicker from 'lego-framework-vue3/src/form-controls/FormDatePicker.vue';

export default {
    install(app) {
        app.component('validated-date-picker', FormDatePicker);
        app.component('delete-modal', DeleteModal);
        app.component('btn', Button);
        app.component('tabs', Tabs);
        app.component('edit-btn', EditButton);
        app.component('delete-btn', DeleteButton);
        app.component('tab', Tab);
        app.component('checkbox-input', FormCheckbox);
        app.component('modal', Modal);
        app.component('validated-input', FormInput);
        app.component('validated-textarea', FormTextArea);
        app.component('b-form', Form);
        app.component('s-form', SimpleForm);
        app.component('vue-table', VueTable);
        app.component('loading-animation', LoadingAnimation);
        app.component('file-input', FormFileInput);
    }
};
