export const getApiErrorMessage = (error, fallbackMessage) => {
  const responseData = error?.response?.data

  if (!responseData) {
    return fallbackMessage
  }

  if (responseData.message && !responseData.errors) {
    return responseData.message
  }

  if (responseData.errors) {
    return Object.values(responseData.errors).flat().join(' | ')
  }

  return fallbackMessage
}
