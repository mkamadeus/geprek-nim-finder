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
    <UiFieldGroup class="gap-4">
      <!-- LANGUAGE SETTINGS -->
      <!-- <UiField orientation="responsive">
        <UiFieldContent>
          <UiFieldLabel for="locale">
            Bahasa
          </UiFieldLabel>
          <UiFieldDescription id="locale-description">
            Pilih bahasa yang ingin digunakan.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSelect v-model="locale">
          <UiSelectTrigger id="locale" class="@md/field-group:min-w-40" aria-describedby="locale-description">
            <UiSelectValue />
          </UiSelectTrigger>
          <UiSelectContent>
            <UiSelectItem value="id">🇮🇩 ID</UiSelectItem>
            <UiSelectItem value="en">🇺🇸 EN</UiSelectItem>
            <UiSelectItem value="cn">🇨🇳 CN</UiSelectItem>
          </UiSelectContent>
        </UiSelect>
      </UiField> -->
      <!-- YEAR LIMIT SETTINGS -->
      <UiField orientation="responsive">
        <UiFieldContent>
          <UiFieldLabel for="year-limit">
            Batas angkatan
          </UiFieldLabel>
          <UiFieldDescription id="year-limit-description">
            Batasi tahun angkatan untuk mengurangi hasil pencarian.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSelect v-model="settings.yearLimit">
          <UiSelectTrigger
            id="year-limit"
            class="@md/field-group:min-w-40"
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
      </UiField>
      <!-- MAJOR MODE SETTINGS -->
      <UiField orientation="responsive">
        <UiFieldContent>
          <UiFieldLabel for="major-mode">
            Tampilan jurusan/fakultas
          </UiFieldLabel>
          <UiFieldDescription id="major-mode-description">
            Tampilkan nama panjang, singkatan, atau keduanya untuk jurusan/fakultas.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSelect v-model="settings.majorMode">
          <UiSelectTrigger
            id="major-mode"
            class="@md/field-group:min-w-40"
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
      </UiField>
      <!-- SHOW YEAR SETTINGS -->
      <UiField orientation="horizontal">
        <UiFieldContent>
          <UiFieldLabel for="show-year">
            Tahun jurusan/fakultas
          </UiFieldLabel>
          <UiFieldDescription id="show-year-description">
            Tampilkan tahun untuk jurusan/fakultas.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSwitch
          id="show-year"
          v-model="settings.showYear"
          aria-describedby="show-year-description"
        />
      </UiField>
      <!-- SBM SETTINGS -->
      <UiField orientation="horizontal">
        <UiFieldContent>
          <UiFieldLabel for="use-sbm-year">
            Tahun Kelulusan SBM
          </UiFieldLabel>
          <UiFieldDescription id="use-sbm-year-description">
            Gunakan tahun kelulusan SBM untuk tampilan dan pencarian.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSwitch
          id="use-sbm-year"
          v-model="settings.useSBMYear"
          aria-describedby="use-sbm-year-description"
        />
      </UiField>
    </UiFieldGroup>
  </ClientOnly>
</template>
