<template>
    <b-form :save-url="addUrl" @success="formSuccess" @failure="formFailure" v-slot="{model, loading}"
            :initial-data="initialData" :save-params="{api_key: currentUser.api_key}">

        <div class="row col-12">
            <validated-input class="col-4" label="Course id" v-model="model.course_id"
                             :rules="rules.course_id" :disabled="loading"/>

            <validated-input class="col-5" label="Title" v-model="model.title"
                         :rules="rules.title" :disabled="loading"/>

            <validated-input class="col-3" label="Type Of Training" v-model="model.type_of_training"
                         :rules="rules.type_of_training" :disabled="loading"/>
        </div>

        <div class="row col-12">
            <validated-textarea class="col-12" label="Content" v-model="model.content"
                         :rules="rules.content" :disabled="loading"/>
        </div>

        <div class="row col-12">
            <validated-input class="col-4" label="Duration" v-model="model.duration"
                         :rules="rules.duration" :disabled="loading"/>

            <validated-input class="col-4" label="Fees Text" v-model="model.fees_text"
                         :rules="rules.fees_text" :disabled="loading"/>

            <validated-input class="col-4" label="Fees Number" v-model="model.fees_number"
                         :rules="rules.fees_number" type="number" :disabled="loading"/>
        </div>

        <div class="row col-12">
            <validated-textarea class="col-12" label="Description 1" v-model="model.description_1"
                         :rules="rules.description_1" :disabled="loading"/>

            <validated-textarea class="col-12" label="Description 2" v-model="model.description_2"
                         :rules="rules.description_2" :disabled="loading"/>

            <validated-textarea class="col-12" label="Description 3" v-model="model.description_3"
                         :rules="rules.description_3" :disabled="loading"/>
        </div>

        <btn class="trn" size="sm" :loading="loading" color="primary" text="Save"
                                 loading-text="Saving..." :disabled="loading"/>
    </b-form>
</template>

<script>
import urls from '../../../data/urls';
import { mapGetters } from 'vuex';

export default {
    name     : 'EditTraining',
    props    : { initialData : { type : Object } },
    computed : { ...mapGetters(['currentUser']) },
    data () {
        return {
            addUrl : urls.admin.training.addEdit,
            rules  : {
                course_id : {
                    required : true
                },
                title : {
                    required : true
                },
                content : {
                    required : true
                },
                type_of_training : {
                    required : true
                },
                duration : {
                    required : true
                },
                fees_text : {
                    required : true
                },
                fees_number : {
                    required : true
                },
                description_1 : {
                    required : false
                },
                description_2 : {
                    required : false
                },
                description_3 : {
                    required : false
                }

            }
        };
    },

    methods : {
        formSuccess () {
            this.$notify('Successfully Edited Training..!', 'Success',
                {
                    type : 'success'
                }
            );
            this.$emit('success');
        },

        formFailure (response) {
            const json = response.data;
            if (json.permission === false) {
                this.$notify('Invalid Authentication..!', 'Permission Denied',
                    {
                        type : 'warning'
                    }
                );
            }
        }
    }
};
</script>

<style scoped>

</style>
