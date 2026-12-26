<script setup lang="ts">
import { ADMISSION_YEARS } from '~/search/constants'

const settings = useSettings()

const yearLimits = ADMISSION_YEARS.filter(year => year <= 2019)
const majorModes: { value: MajorMode, label: string }[] = [
  { value: 'LONG', label: 'Panjang' },
  { value: 'SHORT', label: 'Singkatan' },
  { value: 'BOTH', label: 'Keduanya' },
]

// Clicking the active option emits undefined, but one always stays selected
function setMajorMode(value: unknown) {
  if (value) settings.majorMode = value as MajorMode
}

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
            Batasi tahun angkatan untuk mengurangi hasil pencarian. Tidak berlaku jika angkatan dipilih.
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
          <UiFieldTitle id="major-mode-label">
            Tampilan jurusan/fakultas
          </UiFieldTitle>
          <UiFieldDescription id="major-mode-description">
            Tampilkan nama panjang, singkatan, atau keduanya untuk jurusan/fakultas.
          </UiFieldDescription>
        </UiFieldContent>
        <UiToggleGroup
          type="single"
          variant="outline"
          aria-labelledby="major-mode-label"
          aria-describedby="major-mode-description"
          :model-value="settings.majorMode"
          @update:model-value="setMajorMode"
        >
          <UiToggleGroupItem
            v-for="{ value, label } in majorModes"
            :key="value"
            :value="value"
            class="flex-1"
          >
            {{ label }}
          </UiToggleGroupItem>
        </UiToggleGroup>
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
      <!-- HIGHLIGHT SETTINGS -->
      <UiField orientation="horizontal">
        <UiFieldContent>
          <UiFieldLabel for="show-highlights">
            Sorot hasil pencarian
          </UiFieldLabel>
          <UiFieldDescription id="show-highlights-description">
            Tandai bagian nama dan NIM yang cocok dengan pencarian.
          </UiFieldDescription>
        </UiFieldContent>
        <UiSwitch
          id="show-highlights"
          v-model="settings.showHighlights"
          aria-describedby="show-highlights-description"
        />
      </UiField>
    </UiFieldGroup>
  </ClientOnly>
</template>
