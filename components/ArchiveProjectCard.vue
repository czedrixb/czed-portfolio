<template>
  <article class="archive-card" :data-project="project.name">
    <div class="archive-preview" :class="{ 'archive-preview-split': project.previewImages?.length > 1 }">
      <template v-if="project.previewImages?.length > 1">
        <img v-for="image in project.previewImages" :key="image.src" :src="image.src" :alt="image.alt" loading="lazy" />
      </template>
      <img v-else :src="project.image" :alt="`${project.name} project preview`" loading="lazy" />
    </div>

    <div class="archive-card-body">
      <div class="archive-card-topline">
        <p class="archive-category">{{ project.categories.join(' / ') }}</p>
        <span>{{ String(index + 1).padStart(2, '0') }}</span>
      </div>
      <h2>{{ project.name }}</h2>
      <p class="archive-subtitle">{{ project.subtitle }}</p>
      <p class="archive-description">{{ project.description }}</p>

      <ul class="archive-tags" :aria-label="`${project.name} categories`">
        <li v-for="category in project.secondaryCategories" :key="category">{{ category }}</li>
      </ul>

      <ul class="archive-tech" :aria-label="`${project.name} technology stack`">
        <li v-for="technology in project.tech" :key="technology">{{ technology }}</li>
      </ul>

      <div class="archive-card-footer">
        <div v-if="project.workedWith" class="project-attribution">
          <p class="worked-with">Worked with {{ project.workedWith }}</p>
          <p v-if="project.contribution" class="project-contribution">{{ project.contribution }}</p>
        </div>
        <p v-else class="worked-with">Personal project</p>

        <a
          v-if="project.archiveAction === 'external'"
          class="archive-action"
          :href="project.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Visit ${project.name} live site`"
        >Visit live site <span aria-hidden="true">&#8599;</span></a>
        <button
          v-else-if="project.archiveAction === 'modal'"
          class="archive-action"
          type="button"
          :aria-label="`Open ${project.name} project details`"
          @click="$emit('open', $event.currentTarget)"
        >View details <span aria-hidden="true">&#8599;</span></button>
        <span v-else class="archive-static-label">Web + Android</span>
      </div>
    </div>
  </article>
</template>

<script setup>
defineProps({ project: Object, index: Number });
defineEmits(['open']);
</script>
