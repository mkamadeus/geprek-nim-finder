<script setup lang="ts">
const settings = useSettings()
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
          <Dropdown id="locale" v-model="locale" :values="['id', 'en', 'cn']" :options="['🇮🇩 ID', '🇺🇸 EN', '🇨🇳 CN']" />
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
          <Dropdown
            id="year-limit"
            v-model="settings.yearLimit"
            aria-describedby="year-limit-description"
            :values="[2016, 2017, 2018, 2019]"
            :options="[2016, 2017, 2018, 2019]"
          />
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
          <Dropdown
            id="major-mode"
            v-model="settings.majorMode"
            aria-describedby="major-mode-description"
            :values="['LONG', 'SHORT', 'BOTH']"
            :options="['Panjang', 'Singkatan', 'Keduanya']"
          />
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
        <Switch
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
        <Switch
          id="use-sbm-year"
          v-model="settings.useSBMYear"
          aria-describedby="use-sbm-year-description"
        />
      </div>
    </section>
  </ClientOnly>
</template>
