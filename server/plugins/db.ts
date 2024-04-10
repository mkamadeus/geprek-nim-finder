import { setupFacultiesData } from '../repository/faculty'
import { setupMajorsData } from '../repository/major'
import { setupCodeToIDMapping, setupFacultyDirectory, setupIDMapping } from '../repository/mapping'
import { setupStudentsData } from '../repository/student'

export default defineNitroPlugin(async () => {
  await Promise.all([setupStudentsData(), setupMajorsData(), setupFacultiesData()])
  await setupCodeToIDMapping()
  await setupFacultyDirectory()
  await setupIDMapping()
})
