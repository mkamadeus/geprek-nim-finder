<script setup lang="ts">
const settings = useSettings()

const yearLimits = [2016, 2017, 2018, 2019]
const majorModes: { value: MajorMode, label: string }[] = [
  { value: 'LONG', label: 'Panjang' },
  { value: 'SHORT', label: 'Singkatan' },
  { value: 'BOTH', label: 'Keduanya' },
]

// const { t, locale } = useI18n();

// const locale = useLocalStorage('geprek-locale', 'id')
</script>

<template>
  <ClientOnly>
    <section
      flex="~ col"
      space-y-4
      text="black dark:gray-300"
    >
      <!-- LANGUAGE SETTINGS -->
      <!-- <div
        flex="~ col lg:row"
        gap="2 lg:4"
        justify="lg:between"
        items="lg:center"
      >
        <div>
          <label
            for="locale"
            text="sm lg:base"
            font-bold
          >
            Bahasa
          </label>
          <div text="xs lg:sm">
            Pilih bahasa yang ingin digunakan.
          </div>
        </div>
        <div w="full lg:40" shrink-0>
          <UiSelect v-model="locale">
            <UiSelectTrigger id="locale" class="w-full">
              <UiSelectValue />
            </UiSelectTrigger>
            <UiSelectContent>
              <UiSelectItem value="id">🇮🇩 ID</UiSelectItem>
              <UiSelectItem value="en">🇺🇸 EN</UiSelectItem>
              <UiSelectItem value="cn">🇨🇳 CN</UiSelectItem>
            </UiSelectContent>
          </UiSelect>
        </div>
      </div> -->
      <!-- YEAR LIMIT SETTINGS -->
      <div
        flex="~ col lg:row"
        gap="2 lg:4"
        justify="lg:between"
        items="lg:center"
      >
        <div>
          <label
            for="year-limit"
            text="sm lg:base"
            font-bold
          >
            Batas angkatan
          </label>
          <div
            id="year-limit-description"
            text="xs lg:sm"
          >
            Batasi tahun angkatan untuk mengurangi hasil pencarian.
          </div>
        </div>
        <div
          w="full lg:40"
          shrink-0
        >
          <UiSelect v-model="settings.yearLimit">
            <UiSelectTrigger
              id="year-limit"
              class="w-full"
              aria-describedby="year-limit-description"
            >
              <UiSelectValue />
            </UiSelectTrigger>
            <UiSelectContent>
              <UiSelectItem
                v-for="year in yearLimits"
                :key="year"
                :value="year"
              >
                {{ year }}
              </UiSelectItem>
            </UiSelectContent>
          </UiSelect>
        </div>
      </div>
      <!-- MAJOR MODE SETTINGS -->
      <div
        flex="~ col lg:row"
        gap="2 lg:4"
        justify="lg:between"
        items="lg:center"
      >
        <div>
          <label
            for="major-mode"
            text="sm lg:base"
            font-bold
          >
            Tampilan jurusan/fakultas
          </label>
          <div
            id="major-mode-description"
            text="xs lg:sm"
          >
            Tampilkan nama panjang, singkatan, atau keduanya untuk jurusan/fakultas.
          </div>
        </div>
        <div
          w="full lg:40"
          shrink-0
        >
          <UiSelect v-model="settings.majorMode">
            <UiSelectTrigger
              id="major-mode"
              class="w-full"
              aria-describedby="major-mode-description"
            >
              <UiSelectValue />
            </UiSelectTrigger>
            <UiSelectContent>
              <UiSelectItem
                v-for="{ value, label } in majorModes"
                :key="value"
                :value="value"
              >
                {{ label }}
              </UiSelectItem>
            </UiSelectContent>
          </UiSelect>
        </div>
      </div>
      <!-- SHOW YEAR SETTINGS -->
      <div
        flex="~"
        gap-4
        justify-between
        items-center
      >
        <div>
          <label
            for="show-year"
            text="sm lg:base"
            font-bold
          >
            Tahun jurusan/fakultas
          </label>
          <div
            id="show-year-description"
            text="xs lg:sm"
          >
            Tampilkan tahun untuk jurusan/fakultas.
          </div>
        </div>
        <UiSwitch
          id="show-year"
          v-model="settings.showYear"
          aria-describedby="show-year-description"
        />
      </div>
      <!-- SBM SETTINGS -->
      <div
        flex="~"
        gap-4
        justify-between
        items-center
      >
        <div>
          <label
            for="use-sbm-year"
            text="sm lg:base"
            font-bold
          >
            Tahun Kelulusan SBM
          </label>
          <div
            id="use-sbm-year-description"
            text="xs lg:sm"
          >
            Gunakan tahun kelulusan SBM untuk tampilan dan pencarian.
          </div>
        </div>
        <UiSwitch
          id="use-sbm-year"
          v-model="settings.useSBMYear"
          aria-describedby="use-sbm-year-description"
        />
      </div>
    </section>
  </ClientOnly>
</template>
