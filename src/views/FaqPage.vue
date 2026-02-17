<template>
  <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mt-12 mb-6">
    Часто задаваемые вопросы
  </h1>

  <div v-if="loading" class="flex justify-center py-6">
    <p>Загрузка...</p>
  </div>

  <div v-else-if="error" class="text-red-500 py-6">
    {{ error }}
  </div>

  <template v-else>
    <template v-for="(faq, index) in faqItems" :key="faq.id">
      <TrustyAccordion
        class="text-main text-[1.25rem] leading-[100%] tracking-[0]"
        :title="faq.question"
      >
        <p
          class="pt-3 text-grey text-[1rem] font-medium leading-[100%] tracking-[0]"
          v-html="faq.answer"
        ></p>
        <div v-if="faq.media && faq.media.length" class="mt-3">
          <img
            v-for="(media, mediaIndex) in faq.media"
            :key="mediaIndex"
            :src="media"
            class="max-w-full rounded-md mb-2"
            alt="FAQ изображение"
          />
        </div>
      </TrustyAccordion>
      <hr v-if="index < faqItems.length - 1" class="border-[#0000001A] my-6" />
    </template>
  </template>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import TrustyAccordion from '@/components/ui/TrustyAccordion.vue'
  import { FaqAPI } from '@/api/faq'

  const faqItems = ref([])
  const loading = ref(true)
  const error = ref(null)

  const fetchFaq = async () => {
    try {
      loading.value = true
      const response = await FaqAPI.getFaq()
      if (response.data.success) {
        faqItems.value = response.data.data
      } else {
        error.value = response.data.message || 'Произошла ошибка при загрузке FAQ'
      }
    } catch (err) {
      error.value = 'Не удалось загрузить FAQ. Пожалуйста, попробуйте позже.'
      console.error('Error fetching FAQ:', err)
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchFaq()
  })
</script>
