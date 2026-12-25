declare global {
  type MajorID
    = | '101'
      | '102'
      | '103'
      | '104'
      | '105'
      | '106'
      | '107'
      | '108'
      | '112'
      | '114'
      | '115'
      | '116'
      | '119'
      | '120'
      | '121'
      | '122'
      | '123'
      | '125'
      | '128'
      | '129'
      | '130'
      | '131'
      | '132'
      | '133'
      | '134'
      | '135'
      | '136'
      | '137'
      | '143'
      | '144'
      | '145'
      | '150'
      | '151'
      | '152'
      | '153'
      | '154'
      | '155'
      | '157'
      | '158'
      | '170'
      | '172'
      | '173'
      | '174'
      | '175'
      | '180'
      | '181'
      | '182'
      | '183'
      | '190'
      | '192'

  // TODO: to implement locales
  interface Major {
    id: MajorID
    faculty: FacultyID
    shortName: string
    name: string
  }

  interface RawMajor {
    id: MajorID
    faculty: FacultyID
    short_name: string
    name: string
    locales: unknown
  }
}

export {}
