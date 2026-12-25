import { setupFacultiesData } from '../repository/faculty'
import { setupMajorsData } from '../repository/major'
import { setupCodeToIDMapping, setupFacultyDirectory, setupIDMapping } from '../repository/mapping'
import { fetchStudents } from '../repository/student'
import { createSearchEngine, setSearchEngine } from '../utils/searchEngine'

export default defineNitroPlugin(async nitroApp => {
  const ready = loadData()

  // Nitro doesn't wait for async plugins, so hold API requests until the data is loaded
  nitroApp.hooks.hook('request', async event => {
    if (event.path.startsWith('/api/')) await ready
  })

  await ready
})

async function loadData() {
  console.info('🚀 Starting Geprek NIM Finder server initialization...')

  try {
    console.info('📊 Loading core data...')
    const [students] = await Promise.all([
      fetchStudents(),
      setupMajorsData(),
      setupFacultiesData(),
    ])

    // Setup mappings (make directory setup optional)
    console.info('🗺️ Setting up mappings...')
    const codeToID = await setupCodeToIDMapping()

    console.info(`🔍 Preparing search for ${students.length} students...`)
    setSearchEngine(createSearchEngine(students, codeToID))

    // Try to setup faculty directory, but don't fail if it's not available
    try {
      await setupFacultyDirectory()
      console.info('✅ Faculty directory loaded successfully')
    } catch (error) {
      console.warn('⚠️ Faculty directory not available, continuing without it:', error)
    }

    await setupIDMapping()

    console.info('✅ Server initialization complete!')
  } catch (error) {
    console.error('❌ Server initialization failed:', error)
    throw error
  }
}
