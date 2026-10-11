import { getUserFacingError } from '../utils/errorMessage.js'

function ErrorMessage({ message = 'Something went wrong.' }) {
  const friendlyMessage = getUserFacingError(message)

  return (
    <div className="mt-10 bg-red-50 p-5 text-center text-red-700" role="alert">
      <p>{friendlyMessage}</p>
    </div>
  )
}

export default ErrorMessage
