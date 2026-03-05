'use client'

import { useState } from 'react'

const BookEvent = () => {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  return (
    <div id="book-event">
      {submitted ? (
        <p className="text-sm">Thanks you for signing up!</p>
      ) : (
        <form>
          <div>
            <label htmlFor="email">Email Address</label>
            <input id="email" type="email" placeholder="Enter your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <button type="submit" className="button-submit">Submit</button>
        </form>
      )}
    </div>
  )
}

export default BookEvent