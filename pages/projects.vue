<template>
  <div id="content" class="portfolio-shell projects-page">
    <header class="projects-header">
      <div class="projects-header-nav">
        <NuxtLink to="/" class="projects-home-link"><span aria-hidden="true">&#8592;</span> Home</NuxtLink>
        <button
          class="theme-toggle"
          type="button"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <span class="theme-toggle-track" aria-hidden="true"><span class="theme-toggle-thumb" /></span>
          <span>{{ theme === 'dark' ? 'Dark' : 'Light' }}</span>
        </button>
      </div>
      <p class="eyebrow">Selected work</p>
      <h1 ref="pageTitle" tabindex="-1">All projects.</h1>
      <p class="projects-intro">Explore projects across web, mobile, and digital experiences.</p>
    </header>

    <nav class="project-filters" aria-label="Filter projects">
      <button
        v-for="filter in filters"
        :key="filter"
        type="button"
        :disabled="!ready"
        :aria-pressed="activeFilter === filter"
        @click="activeFilter = filter"
      >{{ filter }} <span>{{ countFor(filter) }}</span></button>
    </nav>

    <p class="filter-status" aria-live="polite">Showing {{ rangeStart }}–{{ rangeEnd }} of {{ filteredProjects.length }} {{ filteredProjects.length === 1 ? 'project' : 'projects' }}</p>

    <section class="archive-grid" aria-label="Project archive">
      <ArchiveProjectCard
        v-for="project in paginatedProjects"
        :key="project.name"
        :project="project"
        :index="projects.indexOf(project)"
        @open="openProject(project, $event)"
      />
    </section>

    <nav v-if="totalPages > 1" class="archive-pagination" aria-label="Project pages">
      <button type="button" :disabled="currentPage === 1" aria-label="Previous project page" @click="currentPage--">&#8592; Previous</button>
      <button
        v-for="pageNumber in totalPages"
        :key="pageNumber"
        type="button"
        :aria-label="`Go to project page ${pageNumber}`"
        :aria-current="currentPage === pageNumber ? 'page' : undefined"
        @click="currentPage = pageNumber"
      >{{ pageNumber }}</button>
      <button type="button" :disabled="currentPage === totalPages" aria-label="Next project page" @click="currentPage++">Next &#8594;</button>
    </nav>

    <ProjectDetailModal
      :project="activeProject"
      :projects="modalProjects"
      :project-index="activeIndex"
      :origin="origin"
      @close="closeProject"
      @change-project="changeProject"
    />
  </div>
</template>

<script setup>
import projects from '~/assets/data/projects.json';

const { theme, toggleTheme } = useTheme();
const pageTitle = ref(null);
const ready = ref(false);
const filters = ['All', 'Personal', 'Web Apps', 'Websites', 'Mobile'];
const activeFilter = ref('All');
const currentPage = ref(1);
const pageSize = 6;
const modalProjects = projects.filter(project => project.archiveAction === 'modal');
const activeIndex = ref(-1);
const origin = shallowRef(null);
const activeProject = computed(() => modalProjects[activeIndex.value] ?? null);
const filteredProjects = computed(() => {
  if (activeFilter.value === 'All') return projects;
  if (activeFilter.value === 'Personal') return projects.filter(project => !project.workedWith);
  return projects.filter(project => project.categories.includes(activeFilter.value));
});
const totalPages = computed(() => Math.max(1, Math.ceil(filteredProjects.value.length / pageSize)));
const paginatedProjects = computed(() => filteredProjects.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize));
const rangeStart = computed(() => filteredProjects.value.length ? (currentPage.value - 1) * pageSize + 1 : 0);
const rangeEnd = computed(() => Math.min(currentPage.value * pageSize, filteredProjects.value.length));

function countFor(filter) {
  if (filter === 'All') return projects.length;
  if (filter === 'Personal') return projects.filter(project => !project.workedWith).length;
  return projects.filter(project => project.categories.includes(filter)).length;
}
function openProject(project, trigger) {
  origin.value = trigger;
  activeIndex.value = modalProjects.findIndex(item => item.name === project.name);
}
function closeProject() { activeIndex.value = -1; }
function changeProject(index) { activeIndex.value = index; }
watch(activeFilter, () => { currentPage.value = 1; });
onMounted(() => {
  ready.value = true;
  requestAnimationFrame(() => requestAnimationFrame(() => pageTitle.value?.focus({ preventScroll: true })));
});

const siteUrl = 'https://my-portfolio-five-rho-11.vercel.app';
const description = 'Explore Czedrix Barcena’s web applications, mobile products, and websites.';
useSeoMeta({
  title: 'Projects | Czedrix Barcena',
  description,
  ogTitle: 'Projects | Czedrix Barcena',
  ogDescription: description,
  ogType: 'website',
  ogUrl: `${siteUrl}/projects`,
  ogImage: `${siteUrl}/images/img-hero.png`,
  twitterCard: 'summary_large_image',
  twitterTitle: 'Projects | Czedrix Barcena',
  twitterDescription: description,
  twitterImage: `${siteUrl}/images/img-hero.png`,
});
useHead({ link: [{ rel: 'canonical', href: `${siteUrl}/projects` }] });
</script>
