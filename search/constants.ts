export const GEPREK_NIM_DATA_BASE_URL
  = 'https://cdn.jsdelivr.net/gh/mkamadeus/geprek-nim-data@v2.0.2'

export const STUDENT_JSON_LIST = [
  '13.json',
  '14.json',
  '15.json',
  '16.json',
  '17.json',
  '18.json',
  '19.json',
  '20.json',
  '21.json',
  '22.json',
  '23.json',
]

// 2013, 2014, ... taken from the file names
export const ADMISSION_YEARS = STUDENT_JSON_LIST.map(file => 2000 + Number.parseInt(file, 10))

// The dataset only has faculty NIMs for these
export const YEARS_WITHOUT_MAJORS = [2023]

// SBM years can be shown 3 years after the admission year in the NIM
export const SBM_CODES = ['190', '192', '197']
export const SBM_YEAR_OFFSET = 3

// Faculties that split later. Students without a major up to lastYear could belong to any of them
export const FACULTY_SPLITS = [
  { code: '165', lastYear: 2021, faculties: ['165', '196'] }, // STEI: STEI-R and STEI-K
]
