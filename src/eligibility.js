
export function checkEligibility(profile, schemes) {
  const age = Number(profile.age)

  return schemes
    .filter(scheme => scheme.occupation === profile.occupation)
    .map(scheme => {
      let questions = []

      switch (scheme.name) {
        case 'PM-KISAN':
          questions = [
            'Does your family own cultivable agricultural land?',
            'Does your family meet the scheme exclusion rules?'
          ]
          break

        case 'PM Fasal Bima Yojana':
          questions = [
            'Are you cultivating a notified crop?',
            'Is your area covered for the current season?'
          ]
          break

        case 'National Scholarship Portal':
          questions = [
            'Are you enrolled in an educational institution?',
            'Do you meet the specific scholarship income criteria?'
          ]
          break

        case 'PM Vishwakarma':
          questions = [
            'Do you work in an eligible traditional trade?',
            'Do you meet the other scheme requirements?'
          ]
          break

        case 'MGNREGA':
          questions = [
            'Do you belong to a rural household?',
            'Are you willing to perform unskilled manual work?'
          ]
          break
      }

      const ageRestricted =
        scheme.name === 'MGNREGA' ||
        scheme.name === 'PM Vishwakarma'

      const ageMismatch = ageRestricted && age < 18

      return {
        ...scheme,
        status: ageMismatch
          ? 'Age requirement not met'
          : 'Potentially Eligible',
        reason: ageMismatch
          ? 'This scheme requires an adult applicant.'
          : 'Your occupation matches the scheme category.',
        questions
      }
    })
}
